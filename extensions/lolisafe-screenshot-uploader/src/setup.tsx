import { showHUD, closeMainWindow, getPreferenceValues, openExtensionPreferences } from "@raycast/api";

interface Preferences {
  safeUrl: string;
  safeToken: string;
  safeAlbumId: string;
}

export default async function Command() {
  const { safeUrl, safeToken, safeAlbumId } = getPreferenceValues<Preferences>();

  if (!safeUrl || !safeToken || !safeAlbumId) {
    await openExtensionPreferences();
    return;
  }

  // Verify the token
  try {
    const response = await fetch(`${safeUrl}/api/tokens/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token: safeToken }),
    });
    const data = (await response.json()) as { success: boolean };

    if (data.success) {
      await showHUD("lolisafe connected successfully ✅");
      await closeMainWindow();
    } else {
      await showHUD("Invalid token — opening preferences…");
      await openExtensionPreferences();
    }
  } catch {
    await showHUD("Connection failed — opening preferences…");
    await openExtensionPreferences();
  }
}
