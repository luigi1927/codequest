import { configForUser } from './avatar.js';

export const userInclude = {
  avatar: true,
  avatars: { select: { avatarId: true } },
  avatarItems: { select: { item: { select: { slug: true } } } },
  path: { include: { language: true } },
};

function isoDay(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : null;
}

export function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    xpTotal: user.xpTotal,
    coins: user.coins,
    avatar: user.avatar
      ? { id: user.avatar.id, name: user.avatar.name, assetUrl: user.avatar.assetUrl }
      : null,
    ownedAvatarIds: user.avatars.map((owned) => owned.avatarId),
    avatarConfig: configForUser(user),
    ownedItemSlugs: user.avatarItems?.map((owned) => owned.item.slug) ?? [],
    pathId: user.pathId,
    path: user.path
      ? {
          id: user.path.id,
          title: user.path.title,
          description: user.path.description,
          architecture: user.path.architecture,
          icon: user.path.icon,
          language: {
            id: user.path.language.id,
            name: user.path.language.name,
            slug: user.path.language.slug,
            icon: user.path.language.icon,
          },
        }
      : null,
    streakDays: user.streakDays,
    lastChestDate: isoDay(user.lastChestDate),
    recoveryKey: user.recoveryKey ?? null,
  };
}

