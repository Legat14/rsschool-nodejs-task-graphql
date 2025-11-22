import { GraphQLFloat, GraphQLObjectType } from 'graphql';
import { MemberTypeIdEnum } from './MemberTypeIdEnum.js';

export const MemberType = new GraphQLObjectType({
  name: 'MemberType',
  fields: () => ({
    id: { type: MemberTypeIdEnum },
    discount: { type: GraphQLFloat },
    postsLimitPerMonth: { type: GraphQLFloat },
  }),
});
