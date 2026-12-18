import type { Page } from "@playwright/test";
import { StaticContentPage } from "./static-content-page";

export class OpenDataPage extends StaticContentPage {
  constructor(page: Page) {
    super(page, "open-data-page", "/other/open-data");
  }
}
