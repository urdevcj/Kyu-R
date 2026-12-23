import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  grantRoleSchema,
  revokeRoleSchema,
  replaceRoleSchema,
} from '../validators/admin.schema.js';

const roleMigration = await readFile(
  new URL('../../database/migrations/20261223000100_enforce_admin_role_integrity_and_settings_access.sql', import.meta.url),
  'utf8'
);
const adminRoutes = await readFile(new URL('../routes/admin.routes.js', import.meta.url), 'utf8');
const userService = await readFile(new URL('../services/user.service.js', import.meta.url), 'utf8');
const adminService = await readFile(new URL('../services/admin.service.js', import.meta.url), 'utf8');

function functionBody(name) {
  const match = roleMigration.match(new RegExp(
    'CREATE OR REPLACE FUNCTION public\\.' + name +
    '\\([\\s\\S]*?AS \\$\\$([\\s\\S]*?)\\$\\$;'
  ));
  assert.ok(match, 'Expected migration function ' + name);
  return match[1];
}

function routeBlock(method, routePath) {
  const start = adminRoutes.indexOf('router.' + method + '(\n  \'' + routePath + '\'');
  assert.notEqual(start, -1, 'Expected ' + method.toUpperCase() + ' ' + routePath);
  const end = adminRoutes.indexOf('\n);', start);
  assert.notEqual(end, -1, 'Expected route to end for ' + routePath);
  return adminRoutes.slice(start, end);
}

test('role grant and revoke payloads allow only supported core roles', () => {
  for (const schema of [grantRoleSchema, revokeRoleSchema]) {
    assert.equal(schema.safeParse({ userId: 'user-1', role: 'Developer' }).success, true);
    assert.equal(schema.safeParse({ userId: 'user-1', role: 'Panelist' }).success, false);
    assert.equal(schema.safeParse({ userId: 'user-1', role: 'Student', extra: true }).success, false);
  }
});

test('role replacement requires distinct supported roles and a target user', () => {
  assert.equal(replaceRoleSchema.safeParse({
    userId: 'user-1',
    fromRole: 'Teacher',
    toRole: 'Developer',
  }).success, true);
  assert.equal(replaceRoleSchema.safeParse({
    userId: 'user-1',
    fromRole: 'Teacher',
    toRole: 'Teacher',
  }).success, false);
  assert.equal(replaceRoleSchema.safeParse({
    userId: 'user-1',
    fromRole: 'Teacher',
    toRole: 'Panelist',
  }).success, false);
  assert.equal(replaceRoleSchema.safeParse({
    fromRole: 'Teacher',
    toRole: 'Developer',
  }).success, false);
});

test('role mutation RPCs require a current Developer actor', () => {
  const change = functionBody('admin_change_user_role');
  const replace = functionBody('admin_replace_user_role');

  assert.match(change, /p_granted_by IS NULL[\s\S]*p_action = 'grant' AND p_role = 'Student'/);
  assert.match(change, /WHERE user_id = p_granted_by AND role = 'Developer'/);
  assert.match(replace, /WHERE user_id = p_replaced_by AND role = 'Developer'/);
});

test('role RPCs protect exclusions, atomic replacement, and last-role invariants', () => {
  const change = functionBody('admin_change_user_role');
  const replace = functionBody('admin_replace_user_role');

  assert.match(change, /p_role = 'Developer' AND v_has_teacher/);
  assert.match(change, /p_role = 'Teacher' AND v_has_developer/);
  assert.match(change, /Cannot remove the last assigned role from an account/);
  assert.match(change, /Cannot revoke the last Developer role/);

  assert.match(replace, /p_from_role = 'Teacher' AND p_to_role = 'Developer'/);
  assert.match(replace, /p_from_role = 'Developer' AND p_to_role = 'Teacher'/);
  assert.match(replace, /DELETE FROM public\.user_roles[\s\S]*INSERT INTO public\.user_roles/);
  assert.match(replace, /Cannot revoke the last Developer role/);
});

test('Panelist assignment is serialized, capped, and limited to Teachers', () => {
  const change = functionBody('admin_change_user_role');

  assert.match(change, /pg_advisory_xact_lock\(731904221\)/);
  assert.match(change, /v_role_count >= 6/);
  assert.match(change, /Panelist can only be assigned to accounts that hold the Teacher role/);
});

test('database trigger preserves direct role exclusions and RPC access is restricted', () => {
  const exclusions = functionBody('enforce_admin_role_exclusions');

  assert.match(exclusions, /Student and Teacher roles cannot coexist/);
  assert.match(exclusions, /Teacher cannot be combined with Student or Developer/);
  assert.match(exclusions, /Developer and Teacher roles cannot coexist/);
  assert.match(exclusions, /Panelist can only be assigned to accounts that hold the Teacher role/);

  assert.match(roleMigration, /REVOKE ALL ON FUNCTION public\.admin_change_user_role[\s\S]*FROM PUBLIC, anon, authenticated;\s*GRANT EXECUTE ON FUNCTION public\.admin_change_user_role[\s\S]*TO service_role;/);
  assert.match(roleMigration, /REVOKE ALL ON FUNCTION public\.admin_replace_user_role[\s\S]*FROM PUBLIC, anon, authenticated;\s*GRANT EXECUTE ON FUNCTION public\.admin_replace_user_role[\s\S]*TO service_role;/);
});

test('settings, user roles, and role mutations are Developer-only routes', () => {
  const protectedRoutes = [
    ['get', '/settings'],
    ['get', '/settings/scheduled-access'],
    ['get', '/settings/final-defense-mode'],
    ['patch', '/settings/room-caps'],
    ['get', '/users/search'],
    ['get', '/users/:userId/roles'],
    ['post', '/users/roles/grant'],
    ['post', '/users/roles/revoke'],
    ['post', '/users/roles/replace'],
    ['get', '/panelists'],
    ['get', '/allowlist'],
  ];

  for (const [method, routePath] of protectedRoutes) {
    assert.match(routeBlock(method, routePath), /\.\.\.requireDeveloper/);
  }

  assert.match(routeBlock('get', '/rooms/active-count'), /\.\.\.requireAdmin/);
  assert.match(routeBlock('get', '/announcements'), /\.\.\.requireAnnouncementAdmin/);
});

test('public user search omits roles while Admin search opts in', () => {
  assert.match(userService, /searchUsers\(query, \{ includeRoles = false \} = \{\}\)/);
  assert.match(userService, /if \(includeRoles\) result\.roles = await roleRepository\.findRoleNamesByUserId\(user\.id\)/);
  assert.match(adminService, /return userService\.searchUsers\(query, \{ includeRoles: true \}\)/);
});
