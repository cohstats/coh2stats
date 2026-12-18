import type { Page } from "@playwright/test";
import { StaticContentPage } from "./static-content-page";

export class DesktopAppPage extends StaticContentPage {
  constructor(page: Page) {
    super(page, "desktop-app-page", "/desktop-app");
  }
}
