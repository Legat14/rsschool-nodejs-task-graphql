import { GraphQLFloat, GraphQLObjectType, GraphQLString } from 'graphql';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';
import { MemberType } from './MemberType.js';
import { UUIDType } from './uuid.js';

export function createProfileType(
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
) {
  const Profile = new GraphQLObjectType({
    name: 'Profile',
    fields: () => ({
      id: { type: UUIDType },
      isMale: { type: GraphQLString },
      yearOfBirth: { type: GraphQLFloat },
      memberType: {
        type: MemberType,
        resolve: async (profile) =>
          (await prisma.memberType.findUnique({ where: { id: profile.memberTypeId } })) ??
          null,
      },
    }),
  });

  return Profile;
}
