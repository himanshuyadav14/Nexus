import { Router } from "express";
import { SearchController } from "./search.controller";
import { authenticate } from "../../middlewares/authenticate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.get("/", authenticate, asyncHandler(SearchController.search));

export const searchRoutes = router;
export default searchRoutes;
