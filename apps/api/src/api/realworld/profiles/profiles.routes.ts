import { Router } from 'express';
import { query } from '../shared/database';
import { notImplemented } from '../shared/not-implemented';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
}

router.get(
  '/profiles/:username',
  asyncHandler(async (req, res) => {
    const [profile] = await query<Profile & Record<string, unknown>>(
      `SELECT account.username, profile.bio, profile.image
       FROM "user" AS account
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE account.username = $1`,
      [req.params.username]
    );
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    res.json({ profile: { ...profile, following: false } });
  })
);

router.use('/profiles', notImplemented);
router.use(realWorldErrorHandler);

export default router;
