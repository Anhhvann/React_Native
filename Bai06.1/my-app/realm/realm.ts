import Realm from "realm";
import { UserSchema } from "./UserSchema";

let realm: Realm | null = null;

export const getRealm = async (): Promise<Realm> => {
  if (!realm) {
    realm = await Realm.open({
      path: "auth.realm",
      schema: [UserSchema],
    });
  }
  return realm;
};

export { realm };
