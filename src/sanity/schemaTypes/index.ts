import { featuredProduct } from "./featuredProduct";
import { game } from "./game";
import { history } from "./history";
import { mediaItem } from "./mediaItem";
import { player } from "./player";
import { post } from "./post";
import { siteSettings } from "./siteSettings";
import { sponsor } from "./sponsor";
import { staff } from "./staff";
import { standingsTable } from "./standingsTable";
import { team } from "./team";

export const schemaTypes = [
  siteSettings,
  history,
  post,
  mediaItem,
  player,
  staff,
  game,
  team,
  standingsTable,
  featuredProduct,
  sponsor,
];
