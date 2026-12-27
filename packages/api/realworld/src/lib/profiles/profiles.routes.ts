import { Router } from 'express';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import { query } from '../shared/database';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
}

router.get(
  '/profiles/:username',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const viewerId = res.locals.authUser?.id ?? 0;
    const [profile] = await query<Profile & Record<string, unknown>>(
      `SELECT account.username, profile.bio, profile.image,
              EXISTS (
                SELECT 1 FROM "follow"
                WHERE follower_id = $2 AND followed_id = account.id
              ) AS following
       FROM "user" AS account
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE account.username = $1`,
      [req.params.username, viewerId]
    );
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    res.json({ profile: { ...profile, following: Boolean(profile.following) } });
  })
);

router.post(
  '/profiles/:username/follow',
  requireAuth,
  asyncHandler(async (req, res) => {
    const viewer = res.locals.authUser;
    if (!viewer || viewer.username === req.params.username) {
      res.status(422).json({ errors: { body: ['You cannot follow this profile.'] } });
      return;
    }

    await query(
      `INSERT INTO "follow" (follower_id, followed_id)
       SELECT $1, account.id FROM "user" AS account
       WHERE account.username = $2
       ON CONFLICT (follower_id, followed_id) DO NOTHING`,
      [viewer.id, req.params.username]
    );

    const [updatedProfile] = await query<Profile & Record<string, unknown>>(
      `SELECT account.username, profile.bio, profile.image, TRUE AS following
       FROM "user" AS account
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE account.username = $1`,
      [req.params.username]
    );
    if (!updatedProfile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }
    res.json({ profile: updatedProfile });
  })
);

router.delete(
  '/profiles/:username/follow',
  requireAuth,
  asyncHandler(async (req, res) => {
    const viewer = res.locals.authUser;
    if (!viewer) {
      res.status(401).json({ errors: { body: ['Authentication required.'] } });
      return;
    }

    const [profile] = await query<Profile & Record<string, unknown>>(
      `SELECT account.id, account.username, profile.bio, profile.image
       FROM "user" AS account
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE account.username = $1`,
      [req.params.username]
    );
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    await query(
      'DELETE FROM "follow" WHERE follower_id = $1 AND followed_id = $2',
      [viewer.id, profile.id]
    );
    res.json({
      profile: {
        username: profile.username,
        bio: profile.bio,
        image: profile.image,
        following: false,
      },
    });
  })
);

router.use(realWorldErrorHandler);

export default router;
