import { closeMainWindow, Clipboard, showHUD, getPreferenceValues } from "@raycast/api";
import { execSync } from "child_process";
import { readFileSync } from "fs";

interface Preferences {
    safeUrl: string;
    safeToken: string;
    safeAlbumId?: string;
}

export default async () => {
    await closeMainWindow();
    execSync("/usr/sbin/screencapture -i -p");

    const clipboard = await Clipboard.read();
    if (!clipboard.file) return;

    const filePath = decodeURIComponent(new URL(clipboard.file).pathname);
    const fileBuffer = readFileSync(filePath);

    const timestamp = new Date().getTime();
    const fileName = `screenshot-${timestamp}.png`;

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
        await showHUD(`Screenshot uploaded to lolisafe: ${data.files[0].url}`);
    }
    else {
        await showHUD(`Failed to upload screenshot to lolisafe`);
    }
};