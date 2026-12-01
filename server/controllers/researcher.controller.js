import * as service from '../services/researcher.service.js';
export async function listPublic(req,res,next){try{res.status(200).json({researchers:await service.listPublicProfiles()});}catch(e){next(e);}}
export async function getPublic(req,res,next){try{res.status(200).json({researcher:await service.getPublicProfile(req.params.slug)});}catch(e){next(e);}}
export async function listAdmin(req,res,next){try{res.status(200).json({researchers:await service.listAdminProfiles(req.user.uid)});}catch(e){next(e);}}
export async function create(req,res,next){try{res.status(201).json({researcher:await service.createProfile(req.body,req.user.uid)});}catch(e){next(e);}}
export async function update(req,res,next){try{res.status(200).json({researcher:await service.updateProfile(req.params.id,req.body,req.user.uid)});}catch(e){next(e);}}
export async function remove(req,res,next){try{await service.removeProfile(req.params.id,req.user.uid);res.status(204).send();}catch(e){next(e);}}
