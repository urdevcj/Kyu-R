import * as reviewService from '../services/review.service.js';

export async function getSmartReview(req, res, next) {
  try {
    const review = await reviewService.getSmartReview(
      req.params.sessionId,
      req.user.uid
    );
    res.status(200).json({ review });
  } catch (error) {
    next(error);
  }
}