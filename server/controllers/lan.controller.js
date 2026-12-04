import * as lanService from '../services/lanMultiplayer.service.js';
import * as resultController from './result.controller.js';

export async function issueQuizPackage(req, res, next) {
  try {
    lanService.assertLanServerKey(req.get('x-kyu-r-lan-server-key'));
    const grant = await lanService.issueQuizPackage(req.user.uid, req.body ?? {});
    res.status(201).json(grant);
  } catch (error) {
    next(error);
  }
}

export async function getMobileBootstrap(req, res, next) {
  try {
    const bootstrap = await lanService.getMobileBootstrap(req.user.uid);
    res.status(200).json(bootstrap);
  } catch (error) {
    next(error);
  }
}

export async function issueMobileQuizPackage(req, res, next) {
  try {
    const grant = await lanService.issueQuizPackage(req.user.uid, req.body ?? {}, { includeAnswerKey: false });
    res.status(201).json(grant);
  } catch (error) {
    next(error);
  }
}

export async function verifyMobileJoinTicket(req, res, next) {
  try {
    const result = await lanService.verifyJoinTicket(req.user.uid, req.body ?? {});
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function verifyMobileQuizPackage(req, res, next) {
  try {
    const result = await lanService.verifyMobileQuizPackage(req.user.uid, req.body ?? {});
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function closeMobileRoom(req, res, next) {
  try {
    const result = await lanService.closeMobileRoom(req.user.uid, req.body?.grantId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function registerRoom(req, res, next) {
  try {
    const result = await lanService.registerRoom(req.user.uid, req.body ?? {});
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function issueJoinTicket(req, res, next) {
  try {
    const ticket = await lanService.issueJoinTicket(req.user.uid, req.body ?? {});
    res.status(200).json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function ingestResults(req, res, next) {
  try {
    const result = await lanService.ingestResults(req.user.uid, req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getResults(req, res, next) {
  return resultController.getResultsByRoom(req, res, next);
}

export async function ingestServerResults(req, res, next) {
  try {
    lanService.assertLanServerKey(req.get('x-kyu-r-lan-server-key'));
    const result = await lanService.ingestResults(req.body?.hostId, req.body, { trustedServer: true });
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getServerConfig(req, res, next) {
  try {
    lanService.assertLanServerKey(req.get('x-kyu-r-lan-server-key'));
    const config = await lanService.getLanServerConfig();
    res.status(200).json(config);
  } catch (error) {
    next(error);
  }
}
