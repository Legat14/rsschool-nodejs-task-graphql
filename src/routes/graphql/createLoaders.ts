import DataLoader from 'dataloader';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';

export function createLoaders(
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
) {
  return {
    postsByUserId: new DataLoader(async (userIds: readonly string[]) => {
      const posts = await prisma.post.findMany({
        where: { authorId: { in: [...userIds] } },
      });
      return userIds.map((id) => posts.filter((post) => post.authorId === id));
    }),

    memberTypeById: new DataLoader(async (ids: readonly string[]) => {
      const types = await prisma.memberType.findMany({ where: { id: { in: [...ids] } } });
      const map = new Map(types.map((type) => [type.id, type]));
      return ids.map((id) => map.get(id) || null);
    }),

    profilesByUserId: new DataLoader(async (userIds: readonly string[]) => {
      const profiles = await prisma.profile.findMany({
        where: { userId: { in: [...userIds] } },
      });
      const map = new Map(profiles.map((profile) => [profile.userId, profile]));
      return userIds.map((id) => map.get(id) || null);
    }),

    userSubscribedTo: new DataLoader(async (subscriberIds: readonly string[]) => {
      const rows = await prisma.subscribersOnAuthors.findMany({
        where: { subscriberId: { in: [...subscriberIds] } },
        include: { author: true },
      });
      return subscriberIds.map((id) =>
        rows.filter((row) => row.subscriberId === id).map((row) => row.author),
      );
    }),

    subscribedToUser: new DataLoader(async (authorIds: readonly string[]) => {
      const rows = await prisma.subscribersOnAuthors.findMany({
        where: { authorId: { in: [...authorIds] } },
        include: { subscriber: true },
      });
      return authorIds.map((id) =>
        rows.filter((row) => row.authorId === id).map((row) => row.subscriber),
      );
    }),
  };
}
