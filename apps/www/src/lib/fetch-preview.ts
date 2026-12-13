import { createServerFn } from "@tanstack/react-start";
import { decode } from "html-entities";
import { Parser } from "htmlparser2";
import type { AudioMetadata, ImageMetadata, VideoMetadata } from "react-og-preview";

export const fetchPreview = createServerFn({ method: "GET" })
  .validator((data: string) => data)
  .handler(async ({ data: url }) => {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36",
      },
    });

    const metadata: Partial<{
      url: string;
      title: string;
      description: string | null;
      image: ImageMetadata | null;
      video: VideoMetadata | null;
      audio: AudioMetadata | null;
      twitterCard: string | null;
    }> = { url };

    const imageMeta: Partial<ImageMetadata> = {};
    const videoMeta: Partial<VideoMetadata> = {};
    const audioMeta: Partial<AudioMetadata> = {};

    const handleOpenGraph = (property: string, content: string) => {
      const key = property.replace("og:", "");
      if (key === "title") metadata.title = content;
      if (key === "description") metadata.description = content;
      // Image metadata
      if (key === "image" || key === "image:url") imageMeta.url = content;
      if (key === "image:secure_url") imageMeta.secureUrl = content;
      if (key === "image:type") imageMeta.type = content;
      if (key === "image:width") imageMeta.width = Number.parseInt(content, 10);
      if (key === "image:height") imageMeta.height = Number.parseInt(content, 10);
      if (key === "image:alt") imageMeta.alt = content;
      // Video metadata
      if (key === "video" || key === "video:url") videoMeta.url = content;
      if (key === "video:secure_url") videoMeta.secureUrl = content;
      if (key === "video:type") videoMeta.type = content;
      if (key === "video:width") videoMeta.width = Number.parseInt(content, 10);
      if (key === "video:height") videoMeta.height = Number.parseInt(content, 10);
      // Audio metadata
      if (key === "audio" || key === "audio:url") audioMeta.url = content;
      if (key === "audio:secure_url") audioMeta.secureUrl = content;
      if (key === "audio:type") audioMeta.type = content;
    };

    const handleTwitter = (name: string, content: string) => {
      const key = name.replace("twitter:", "");
      if (key === "card") metadata.twitterCard = content;
      if (key === "title" && !metadata.title) metadata.title = content;
      if (key === "description" && !metadata.description) metadata.description = content;
      if (key === "image" && !imageMeta.url) imageMeta.url = content;
      if (key === "image:alt" && !imageMeta.alt) imageMeta.alt = content;
      // Twitter player (video) metadata
      if (key === "player" && !videoMeta.url) videoMeta.url = content;
      if (key === "player:width" && !videoMeta.width)
        videoMeta.width = Number.parseInt(content, 10);
      if (key === "player:height" && !videoMeta.height)
        videoMeta.height = Number.parseInt(content, 10);
    };

    // Only the first <title> counts; later ones are usually inline SVG titles.
    let titleState: "pending" | "reading" | "done" = "pending";
    let titleText = "";

    const parser = new Parser(
      {
        onopentag(name, attrs) {
          if (name === "title" && titleState === "pending") {
            titleState = "reading";
            return;
          }
          if (name !== "meta") return;

          const { property, content } = attrs;
          const metaName = attrs.name;
          if (!content) return;

          // Extract Open Graph meta tags
          if (property?.startsWith("og:")) handleOpenGraph(property, content);
          // Extract Twitter Card meta tags as fallback
          if (metaName?.startsWith("twitter:")) handleTwitter(metaName, content);
          // Fallback to regular meta description
          if (metaName === "description" && !metadata.description) {
            metadata.description = content;
          }
        },
        ontext(text) {
          if (titleState === "reading") titleText += text;
        },
        onclosetag(name) {
          if (name !== "title" || titleState !== "reading") return;
          titleState = "done";
          // Fallback to title tag
          if (!metadata.title && titleText.trim()) metadata.title = titleText;
        },
      },
      // Keep attribute values raw; title and description are decoded below.
      { decodeEntities: false },
    );

    // Stream the response through the parser
    if (response.body) {
      const decoder = new TextDecoder();
      for await (const chunk of response.body) {
        parser.write(decoder.decode(chunk, { stream: true }));
      }
      parser.write(decoder.decode());
    }
    parser.end();

    // Resolve relative URLs
    const resolveUrl = (urlToResolve: string | undefined): string | undefined => {
      if (!urlToResolve) return undefined;
      if (urlToResolve.startsWith("http")) return urlToResolve;
      try {
        return new URL(urlToResolve, url).href;
      } catch {
        return urlToResolve;
      }
    };

    // Build image metadata if URL exists
    if (imageMeta.url) {
      imageMeta.url = resolveUrl(imageMeta.url);
      if (imageMeta.secureUrl) {
        imageMeta.secureUrl = resolveUrl(imageMeta.secureUrl);
      }
      metadata.image = imageMeta as ImageMetadata;
    }

    // Build video metadata if URL exists
    if (videoMeta.url) {
      videoMeta.url = resolveUrl(videoMeta.url);
      if (videoMeta.secureUrl) {
        videoMeta.secureUrl = resolveUrl(videoMeta.secureUrl);
      }
      metadata.video = videoMeta as VideoMetadata;
    }

    // Build audio metadata if URL exists
    if (audioMeta.url) {
      audioMeta.url = resolveUrl(audioMeta.url);
      if (audioMeta.secureUrl) {
        audioMeta.secureUrl = resolveUrl(audioMeta.secureUrl);
      }
      metadata.audio = audioMeta as AudioMetadata;
    }

    return {
      url,
      title: decode(metadata.title ?? new URL(url).hostname),
      description: metadata.description ? decode(metadata.description) : null,
      image: metadata.image ?? null,
      video: metadata.video ?? null,
      audio: metadata.audio ?? null,
      twitterCard: metadata.twitterCard ?? null,
    };
  });
