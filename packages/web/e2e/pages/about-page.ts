import type { Page } from "@playwright/test";
import { StaticContentPage } from "./static-content-page";

export class AboutPage extends StaticContentPage {
  constructor(page: Page) {
    super(page, "about-page", "/about");
  }
}
