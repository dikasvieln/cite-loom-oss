import { and, eq } from 'drizzle-orm';
import { Router } from 'express';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import { getDatabase } from '../shared/database';
import { follows, profiles, users } from '../shared/schema';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

router.get(
  '/profiles/:username',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const database = await getDatabase();
    const [profile] = await database
      .select({
        id: users.id,
        username: users.username,
        bio: profiles.bio,
        image: profiles.image,
      })
      .from(users)
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(users.username, req.params.username))
      .limit(1);
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    const viewerId = res.locals.authUser?.id ?? 0;
    const [following] =
      viewerId === 0
        ? []
        : await database
            .select({ id: follows.followedId })
            .from(follows)
            .where(and(eq(follows.followerId, viewerId), eq(follows.followedId, profile.id)))
            .limit(1);
    res.json({
      profile: {
        username: profile.username,
        bio: profile.bio,
        image: profile.image,
        following: Boolean(following),
      },
    });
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

    const database = await getDatabase();
    const [profile] = await database
      .select({ id: users.id, username: users.username, bio: profiles.bio, image: profiles.image })
      .from(users)
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(users.username, req.params.username))
      .limit(1);
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    await database
      .insert(follows)
      .values({ followerId: viewer.id, followedId: profile.id })
      .onConflictDoNothing();
    res.json({
      profile: {
        username: profile.username,
        bio: profile.bio,
        image: profile.image,
        following: true,
      },
    });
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

    const database = await getDatabase();
    const [profile] = await database
      .select({ id: users.id, username: users.username, bio: profiles.bio, image: profiles.image })
      .from(users)
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(users.username, req.params.username))
      .limit(1);
    if (!profile) {
      res.status(404).json({ errors: { body: ['Profile not found.'] } });
      return;
    }

    await database
      .delete(follows)
      .where(and(eq(follows.followerId, viewer.id), eq(follows.followedId, profile.id)));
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
