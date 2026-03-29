import { closeMainWindow, Clipboard, showHUD, getPreferenceValues } from "@raycast/api";
import { execSync } from "child_process";
import { readFileSync, existsSync } from "fs";
import { basename } from "path";

interface Preferences {
    safeUrl: string;
    safeToken: string;
    safeAlbumId?: string;
}

export default async () => {
    await closeMainWindow();

    // Open native macOS file picker
    let filePath: string;
    try {
        filePath = execSync(
            `osascript -e 'POSIX path of (choose file with prompt "Select a file to upload")'`
        )
            .toString()
            .trim();
    } catch {
        // User cancelled the file picker
        return;
    }

    if (!filePath || !existsSync(filePath)) {
        await showHUD("No file selected");
        return;
    }

    const fileBuffer = readFileSync(filePath);
    const fileName = basename(filePath);

    const formData = new FormData();
    formData.append("files[]", new Blob([fileBuffer]), fileName);

    // upload file to lolisafe
    const { safeUrl, safeToken, safeAlbumId } = getPreferenceValues<Preferences>();

    const headers = new Headers();
    headers.append("token", `${safeToken}`);
    if (safeAlbumId) {
        headers.append("albumid", `${safeAlbumId}`);
    }

    const response = await fetch(`${safeUrl}/api/upload`, {
        method: "POST",
        body: formData,
        headers,
    });
    const data = await response.json() as { success: boolean; files: { url: string }[] };
    if (data.success) {
        await Clipboard.copy(data.files[0].url);
        await showHUD(`Uploaded: ${data.files[0].url}`);
    } else {
        await showHUD("Failed to upload file to lolisafe");
    }
};