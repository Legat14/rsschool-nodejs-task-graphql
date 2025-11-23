import {
  GraphQLFloat,
  GraphQLInputObjectType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from 'graphql';
import { UUIDType } from './uuid.js';
import { Post } from './post.js';
import { Profile } from './profile.js';

export const User = new GraphQLObjectType({
  name: 'User',
  fields: () => ({
    id: { type: UUIDType },
    name: { type: GraphQLString },
    balance: { type: GraphQLFloat },
    profile: {
      type: Profile,
      resolve: (user, _, { loaders }) => loaders.profilesByUserId.load(user.id),
    },
    posts: {
      type: new GraphQLList(Post),
      resolve: (user, _, { loaders }) => loaders.postsByUserId.load(user.id),
    },
    userSubscribedTo: {
      type: new GraphQLList(User),
      resolve: (user, _, { loaders }) => loaders.userSubscribedTo.load(user.id),
    },
    subscribedToUser: {
      type: new GraphQLList(User),
      resolve: (user, _, { loaders }) => loaders.subscribedToUser.load(user.id),
    },
  }),
});

export const CreateUserInput = new GraphQLInputObjectType({
  name: 'CreateUserInput',
  fields: () => ({
    name: { type: new GraphQLNonNull(GraphQLString) },
    balance: { type: new GraphQLNonNull(GraphQLFloat) },
  }),
});

export const ChangeUserInput = new GraphQLInputObjectType({
  name: 'ChangeUserInput',
  fields: () => ({
    name: { type: GraphQLString },
    balance: { type: GraphQLFloat },
  }),
});
