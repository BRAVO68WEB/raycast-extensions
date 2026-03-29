import { ActionPanel, Grid, Action, Icon, Clipboard, showHUD, getPreferenceValues } from "@raycast/api";
import { useEffect, useState } from "react";

interface LolisafeFile {
  id: number;
  name: string;
  original: string;
  userid: number;
  size: string;
  timestamp: number;
  expirydate: number | null;
  albumid: number;
  extname: string;
  thumb: string;
}

interface AlbumResponse {
  success: boolean;
  files: LolisafeFile[];
  uploadsPerPage: number;
  count: number;
  basedomain: string;
}

interface Preferences {
  safeUrl: string;
  safeToken: string;
  safeAlbumId?: string;
}

export default function Command() {
  const { safeUrl, safeToken, safeAlbumId } = getPreferenceValues<Preferences>();
  const [files, setFiles] = useState<LolisafeFile[]>([]);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [basedomain, setBasedomain] = useState("");

  const loadPage = async (p: number) => {
    setLoading(true);
    const response = await fetch(`${safeUrl}/api/album/${safeAlbumId}/${p}`, {
      method: "GET",
      headers: {
        token: `${safeToken}`,
      },
    });
    const data = (await response.json()) as AlbumResponse;
    if (data.success) {
      setFiles(data.files);
      setTotalCount(data.count);
      setBasedomain(data.basedomain);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPage(page);
  }, [page]);

  const hasNextPage = (page + 1) * 24 < totalCount;
  const hasPrevPage = page > 0;

  return (
    <Grid
      columns={3}
      isLoading={loading}
      searchBarPlaceholder="Search screenshots..."
    >
      {files.map((file) => {
        const fileUrl = `${basedomain}/${file.name}`;
        const thumbUrl = `${basedomain}/${file.thumb}`;
        return (
          <Grid.Item
            key={file.id}
            content={thumbUrl}
            title={file.original}
            subtitle={`${(Number(file.size) / 1024).toFixed(1)} KB`}
            actions={
              <ActionPanel>
                <Action
                  title="Copy URL"
                  icon={Icon.Clipboard}
                  onAction={async () => {
                    await Clipboard.copy(fileUrl);
                    await showHUD("URL copied to clipboard");
                  }}
                />
                <Action.OpenInBrowser title="Open in Browser" url={fileUrl} />
                {hasNextPage && (
                  <Action
                    title="Next Page"
                    icon={Icon.ArrowRight}
                    shortcut={{ modifiers: ["cmd"], key: "arrowRight" }}
                    onAction={() => setPage(page + 1)}
                  />
                )}
                {hasPrevPage && (
                  <Action
                    title="Previous Page"
                    icon={Icon.ArrowLeft}
                    shortcut={{ modifiers: ["cmd"], key: "arrowLeft" }}
                    onAction={() => setPage(page - 1)}
                  />
                )}
              </ActionPanel>
            }
          />
        );
      })}
    </Grid>
  );
}

