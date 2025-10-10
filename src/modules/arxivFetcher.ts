import { getString } from "../utils/locale";

export class ArxivFetcherFactory {
  /**
   * Register right-click menu items for fetching arXiv PDF
   */
  static registerArxivMenuItem() {
    const menuIcon = `chrome://${addon.data.config.addonRef}/content/icons/favicon@0.5x.png`;

    // Register menu item for items (individual papers)
    ztoolkit.Menu.register("item", {
      tag: "menuitem",
      id: "zotero-itemmenu-fetch-arxiv",
      label: getString("menuitem-fetch-arxiv"),
      commandListener: async (ev) => {
        await this.fetchArxivPDFForSelectedItems();
      },
      icon: menuIcon,
    });

    // Register menu item for collections (folders)
    ztoolkit.Menu.register("collection", {
      tag: "menuitem",
      id: "zotero-collectionmenu-fetch-arxiv",
      label: getString("menuitem-fetch-arxiv-collection"),
      commandListener: async (ev) => {
        await this.fetchArxivPDFForCollection();
      },
      icon: menuIcon,
    });
  }

  /**
   * Fetch arXiv PDF for selected items
   */
  static async fetchArxivPDFForSelectedItems() {
    const items = ztoolkit.getGlobal("ZoteroPane").getSelectedItems();

    if (!items || items.length === 0) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("fetch-arxiv-no-selection"),
          type: "fail",
          progress: 100,
        })
        .show();
      return;
    }

    // Filter to only regular items
    const regularItems = items.filter((item: Zotero.Item) =>
      item.isRegularItem(),
    );

    if (regularItems.length === 0) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("fetch-arxiv-no-regular-items"),
          type: "fail",
          progress: 100,
        })
        .show();
      return;
    }

    // Process items
    await this.fetchArxivPDFForItems(regularItems);
  }

  /**
   * Fetch arXiv PDF for all items in selected collection
   */
  static async fetchArxivPDFForCollection() {
    const ZoteroPane = ztoolkit.getGlobal("ZoteroPane");
    const selectedCollection = ZoteroPane.getSelectedCollection();

    if (!selectedCollection) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("fetch-arxiv-no-collection"),
          type: "fail",
          progress: 100,
        })
        .show();
      return;
    }

    // Get all items in the collection (including subcollections if recursive is true)
    const items = selectedCollection.getChildItems();

    if (!items || items.length === 0) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("fetch-arxiv-collection-empty"),
          type: "fail",
          progress: 100,
        })
        .show();
      return;
    }

    // Filter to only regular items
    const regularItems = items.filter((item: Zotero.Item) =>
      item.isRegularItem(),
    );

    if (regularItems.length === 0) {
      new ztoolkit.ProgressWindow(addon.data.config.addonName)
        .createLine({
          text: getString("fetch-arxiv-no-regular-items"),
          type: "fail",
          progress: 100,
        })
        .show();
      return;
    }

    // Show confirmation dialog
    const collectionName = selectedCollection.name;
    const confirmed = ztoolkit.getGlobal("confirm")(
      `${getString("fetch-arxiv-collection-confirm")}\n\n${collectionName}\n\n${getString("fetch-arxiv-collection-count")}: ${regularItems.length}`,
    );

    if (!confirmed) {
      return;
    }

    // Process all items
    await this.fetchArxivPDFForItems(regularItems);
  }

  /**
   * Fetch arXiv PDF for given items
   */
  private static async fetchArxivPDFForItems(items: Zotero.Item[]) {
    const progressWindow = new ztoolkit.ProgressWindow(
      addon.data.config.addonName,
      {
        closeOnClick: false,
        closeTime: -1,
      },
    );

    let successCount = 0;
    let failCount = 0;
    let skippedCount = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      if (!item.isRegularItem()) {
        continue;
      }

      const title = item.getField("title") as string;
      const progress = Math.round(((i + 1) / items.length) * 100);

      progressWindow.createLine({
        text: `[${i + 1}/${items.length}] ${getString("fetch-arxiv-processing")}: ${title.substring(0, 40)}...`,
        type: "default",
        progress: progress,
      });
      progressWindow.show();

      try {
        const arxivId = this.extractArxivId(item);

        if (!arxivId) {
          progressWindow.createLine({
            text: `↳ ${getString("fetch-arxiv-no-id")}`,
            type: "default",
            progress: 100,
          });
          skippedCount++;
          continue;
        }

        // Download PDF from arXiv
        const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
        ztoolkit.log(`Downloading from: ${pdfUrl}`);

        const success = await this.downloadAndAttachPDF(item, pdfUrl, arxivId);

        if (success) {
          progressWindow.createLine({
            text: `↳ ${getString("fetch-arxiv-success")}`,
            type: "success",
            progress: 100,
          });
          successCount++;
        } else {
          // Check if it was skipped because PDF already exists
          const hasValidPDF = await this.hasValidPDFAttachment(item);
          if (hasValidPDF) {
            progressWindow.createLine({
              text: `↳ ${getString("fetch-arxiv-already-exists")}`,
              type: "default",
              progress: 100,
            });
            skippedCount++;
          } else {
            progressWindow.createLine({
              text: `↳ ${getString("fetch-arxiv-failed")}`,
              type: "fail",
              progress: 100,
            });
            failCount++;
          }
        }
      } catch (error) {
        ztoolkit.log(`Error fetching arXiv PDF: ${error}`);
        progressWindow.createLine({
          text: `↳ ${getString("fetch-arxiv-error")}`,
          type: "fail",
          progress: 100,
        });
        failCount++;
      }

      // Add a small delay to avoid overwhelming the server
      await Zotero.Promise.delay(1000);
    }

    // Show summary
    progressWindow.createLine({
      text: `${getString("fetch-arxiv-complete")}: ${successCount} ${getString("fetch-arxiv-success-count")}, ${skippedCount} ${getString("fetch-arxiv-skipped-count")}, ${failCount} ${getString("fetch-arxiv-failed-count")}`,
      type: successCount > 0 ? "success" : failCount > 0 ? "fail" : "default",
      progress: 100,
    });

    progressWindow.startCloseTimer(8000);
  }

  /**
   * Check if item has a valid PDF attachment
   */
  private static async hasValidPDFAttachment(
    item: Zotero.Item,
  ): Promise<boolean> {
    const attachments = item.getAttachments();
    for (const attachmentID of attachments) {
      const attachment = await Zotero.Items.getAsync(attachmentID);
      if (
        attachment &&
        attachment.attachmentContentType === "application/pdf"
      ) {
        const filePath = await attachment.getFilePathAsync();
        if (filePath) {
          const fileExists = await IOUtils.exists(filePath);
          if (fileExists) {
            return true;
          }
        }
      }
    }
    return false;
  }

  /**
   * Extract arXiv ID from item
   */
  private static extractArxivId(item: Zotero.Item): string | null {
    // Check URL field
    const url = item.getField("url") as string;
    if (url) {
      const urlMatch = url.match(/arxiv\.org\/(?:abs|pdf)\/(\d+\.\d+)/);
      if (urlMatch) {
        return urlMatch[1];
      }
    }

    // Check DOI field
    const doi = item.getField("DOI") as string;
    if (doi) {
      const doiMatch = doi.match(/arxiv\.(\d+\.\d+)/i);
      if (doiMatch) {
        return doiMatch[1];
      }
    }

    // Check extra field
    const extra = item.getField("extra") as string;
    if (extra) {
      const extraMatch = extra.match(/arXiv:\s*(\d+\.\d+)/i);
      if (extraMatch) {
        return extraMatch[1];
      }
    }

    return null;
  }

  /**
   * Download PDF and attach to item
   */
  private static async downloadAndAttachPDF(
    item: Zotero.Item,
    pdfUrl: string,
    arxivId: string,
  ): Promise<boolean> {
    try {
      // Check if PDF already exists and is valid
      const attachments = item.getAttachments();
      for (const attachmentID of attachments) {
        const attachment = await Zotero.Items.getAsync(attachmentID);
        if (
          attachment &&
          attachment.attachmentContentType === "application/pdf"
        ) {
          // Check if the file actually exists
          const filePath = await attachment.getFilePathAsync();
          if (filePath) {
            const fileExists = await IOUtils.exists(filePath);
            if (fileExists) {
              ztoolkit.log(
                "Valid PDF attachment already exists, skipping download",
              );
              return false;
            } else {
              ztoolkit.log(
                "PDF attachment exists but file is missing, will re-download",
              );
              // Delete the broken attachment record
              await Zotero.Items.trashTx(attachmentID);
            }
          } else {
            ztoolkit.log(
              "PDF attachment exists but has no file path, will re-download",
            );
            // Delete the broken attachment record
            await Zotero.Items.trashTx(attachmentID);
          }
        }
      }

      // Download PDF to temp directory
      const tempDir = Zotero.getTempDirectory().path;
      const fileName = `${arxivId}.pdf`;
      const tempFile = PathUtils.join(tempDir, fileName);

      // Use Zotero's HTTP request
      const xhr = await Zotero.HTTP.request("GET", pdfUrl, {
        responseType: "arraybuffer",
        timeout: 60000, // 60 seconds timeout
      });

      if (xhr.status !== 200) {
        ztoolkit.log(`HTTP error: ${xhr.status}`);
        return false;
      }

      // Save to temp file
      await IOUtils.write(tempFile, new Uint8Array(xhr.response));

      // Import as attachment
      const attachment = await Zotero.Attachments.importFromFile({
        file: tempFile,
        parentItemID: item.id,
      });

      if (attachment) {
        // Rename attachment
        attachment.setField("title", `${arxivId}.pdf`);
        await attachment.saveTx();

        // Clean up temp file
        await IOUtils.remove(tempFile);

        return true;
      }

      return false;
    } catch (error) {
      ztoolkit.log(`Error downloading PDF: ${error}`);
      return false;
    }
  }
}
