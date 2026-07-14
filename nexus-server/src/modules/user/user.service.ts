import { User, IUser } from "../../models/user.model";
import { ApiError } from "../../utils/ApiError";

export class UserService {
  /**
   * Fetch user details by ID.
   */
  static async getUserProfile(userId: string): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound("User profile not found");
    }
    return user;
  }
}
