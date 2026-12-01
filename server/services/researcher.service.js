import * as repository from '../repositories/researcher.repository.js';
import { AppError } from '../middleware/errorHandler.js';
import * as roleRepository from '../repositories/role.repository.js';
import { Roles } from '../utils/roles.js';

const ARRAY_FIELDS = ['fields','contributions','interests','expertise','projects','publications','education','affiliations','awards','links','custom_sections'];
const TEXT_FIELDS = ['biography','methodology'];

function normalize(row, { publicView = false } = {}) {
  const account = row.users ?? null;
  return {
    id: row.id, userId: row.user_id, slug: row.slug, role: row.role, summary: row.summary, academicStrand: row.academic_strand ?? null,
    fullName: publicView && !row.full_name_public ? null : (row.full_name ?? null),
    ...(publicView ? {} : { fullNamePublic: Boolean(row.full_name_public) }),
    fields: row.fields ?? [], contributions: row.contributions ?? [], biography: row.biography,
    interests: row.interests ?? [], expertise: row.expertise ?? [], methodology: row.methodology,
    projects: row.projects ?? [], publications: row.publications ?? [], education: row.education ?? [],
    affiliations: row.affiliations ?? [], awards: row.awards ?? [], links: row.links ?? [],
    customSections: row.custom_sections ?? [], featured: Boolean(row.featured), sortOrder: row.sort_order,
    published: Boolean(row.published), createdAt: row.created_at, updatedAt: row.updated_at,
    account: account ? { id: account.id, username: account.username, displayName: account.display_name, avatarUrl: account.avatar_url, profileVisibility: account.profile_visibility ?? "public" } : undefined,
  };
}
function toDb(input, actorId, creating = false) {
  const output = {};
  for (const key of ['slug','role','summary','academicStrand','fullName','fullNamePublic','featured','sortOrder','published']) {
    if (input[key] !== undefined) output[({sortOrder:'sort_order', academicStrand:'academic_strand', fullName:'full_name', fullNamePublic:'full_name_public'})[key] ?? key] = input[key];
  }
  for (const key of ARRAY_FIELDS) {
    const camel = key === 'custom_sections' ? 'customSections' : key;
    if (input[camel] !== undefined) output[key] = input[camel];
  }
  for (const key of TEXT_FIELDS) if (input[key] !== undefined) output[key] = input[key];
  if (creating) { output.user_id = actorId; output.created_by = actorId; }
  output.updated_by = actorId;
  return output;
}
function validate(input, creating = false) {

  if (creating && !input.slug) throw new AppError('Profile URL is required.', 422);
  if (input.slug !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) throw new AppError('Use a lowercase URL slug with hyphens only.', 422);
  if (input.academicStrand !== undefined && input.academicStrand !== null && (typeof input.academicStrand !== 'string' || input.academicStrand.length > 80)) throw new AppError('Track, strand, or pathway must be 80 characters or fewer.', 422);
  if (input.fullName !== undefined && input.fullName !== null && (typeof input.fullName !== 'string' || input.fullName.length > 120)) throw new AppError('Full name must be 120 characters or fewer.', 422);
  if (input.fullNamePublic !== undefined && typeof input.fullNamePublic !== 'boolean') throw new AppError('Full name visibility must be a boolean.', 422);
  if (input.role !== undefined && (typeof input.role !== 'string' || !input.role.trim() || input.role.length > 120)) throw new AppError('Role is required and must be 120 characters or fewer.', 422);
  if (input.summary !== undefined && (typeof input.summary !== 'string' || !input.summary.trim() || input.summary.length > 500)) throw new AppError('Short introduction is required and must be 500 characters or fewer.', 422);
  for (const key of ARRAY_FIELDS) {
    const camel = key === 'custom_sections' ? 'customSections' : key;
    if (input[camel] !== undefined && !Array.isArray(input[camel])) throw new AppError(`${camel} must be a list.`, 422);
  }
}
async function hasResearcherRole(userId) {
  const roles = await roleRepository.findRoleNamesByUserId(userId);
  return roles.includes(Roles.RESEARCHER);
}
async function attachAccountRoles(profile) {
  const normalized = normalize(profile);
  if (normalized.account) normalized.account.roles = await roleRepository.findRoleNamesByUserId(profile.user_id);
  return normalized;
}
export async function listAdminProfiles(actorId) {
  if (!(await hasResearcherRole(actorId))) throw new AppError('A Researcher role is required to manage a researcher profile.', 403);
  const profiles = await repository.listProfiles();
  const ownProfile = profiles.find((profile) => profile.user_id === actorId);
  return ownProfile ? [await attachAccountRoles(ownProfile)] : [];
}
export async function listPublicProfiles() {
  const profiles = await repository.listProfiles({publishedOnly:true});
  const eligible = await Promise.all(profiles.map(async (profile) => ({
    profile,
    eligible: (profile.users?.profile_visibility ?? "public") === "public" && await hasResearcherRole(profile.user_id),
  })));
  return eligible.filter((entry) => entry.eligible).map((entry) => normalize(entry.profile, { publicView: true }));
}
export async function getPublicProfile(slug) {
  const row = await repository.findBySlug(slug);
  if (!row || (row.users?.profile_visibility ?? 'public') !== 'public' || !(await hasResearcherRole(row.user_id))) throw new AppError('Researcher profile not found.', 404);
  return normalize(row, { publicView: true });
}
export async function createProfile(input, actorId) {
  validate(input, true);
  if (!(await hasResearcherRole(actorId))) throw new AppError('Only accounts with the Researcher role can create a researcher profile.', 403);
  const existingProfile = await repository.findByUserId(actorId);
  if (existingProfile) throw new AppError('You already have a researcher profile. Edit your existing profile instead.', 409);
  const account = await repository.findAccount(actorId);
  if (!account) throw new AppError('Your Kyu-R account could not be found.', 404);
  try { return await attachAccountRoles({...await repository.createProfile(toDb(input, actorId, true)), users: account}); }
  catch (error) { if (error.code === '23505') throw new AppError('This account or profile URL is already assigned.', 409); throw error; }
}
export async function updateProfile(id, input, actorId) {
  validate(input);
  const existing = await repository.findById(id);
  if (!existing) throw new AppError('Researcher profile not found.', 404);
  if (existing.user_id !== actorId) throw new AppError('You can only edit your own researcher profile.', 403);
  if (input.userId !== undefined) throw new AppError('Account identity cannot be changed in the researcher editor. Use Profile Settings for account information.', 403);
  if (!(await hasResearcherRole(existing.user_id))) throw new AppError('This account no longer has the Researcher role. Its researcher profile cannot be edited.', 403);
  try {
    const row = await repository.updateProfile(id, toDb(input, actorId));
    return await attachAccountRoles({...row, users: await repository.findAccount(row.user_id)});
  } catch (error) { if (error.code === '23505') throw new AppError('That profile URL is already in use.', 409); throw error; }
}
export async function removeProfile(id, actorId) {
  const existing = await repository.findById(id);
  if (!existing) throw new AppError('Researcher profile not found.', 404);
  if (existing.user_id !== actorId) throw new AppError('You can only delete your own researcher profile.', 403);
  if (!(await hasResearcherRole(actorId))) throw new AppError('A Researcher role is required to manage a researcher profile.', 403);
  await repository.deleteProfile(id);
}
