import {
  IconCloudDownload,
  IconLink,
  IconMovie,
  IconMusic,
  IconPhoto,
  IconWorld,
} from "@tabler/icons-react";
import { createFileRoute } from "@tanstack/react-router";
import type { ComponentType, SVGProps } from "react";
import { useCallback, useState } from "react";
import {
  type AudioMetadata,
  type ImageMetadata,
  type MastodonVariant,
  SocialPreview,
  type SocialPreviewProps,
  type SocialPreviewProvider,
  type TwitterVariant,
  type VideoMetadata,
} from "react-og-preview";

import { GitHubIcon, LogoIcon, NpmIcon, ProportionsIcon } from "@/components/brand-icons";
import { ModeToggle } from "@/components/mode-toggle";
import { ProviderIcons } from "@/components/provider-icons";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockCopy,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Frame, FrameActions, FrameBody, FrameHeader, FrameTitle } from "@/components/ui/frame";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Link } from "@/components/ui/link";
import { PackageCommand } from "@/components/ui/package-command";
import { ScrollHeader } from "@/components/ui/scroll-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import { fetchPreview } from "@/lib/fetch-preview";

import { version } from "../../../../packages/react-og-preview/package.json" with { type: "json" };

import "react-og-preview/styles.css";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const REPO_URL = "https://github.com/jakejarvis/react-og-preview";
const NPM_URL = "https://www.npmjs.com/package/react-og-preview";

type Provider = {
  label: string;
  value: SocialPreviewProvider;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

const providers: Provider[] = [
  { label: "Twitter / X", value: "twitter", icon: ProviderIcons.twitter },
  { label: "Facebook", value: "facebook", icon: ProviderIcons.facebook },
  { label: "LinkedIn", value: "linkedin", icon: ProviderIcons.linkedin },
  { label: "Slack", value: "slack", icon: ProviderIcons.slack },
  { label: "Discord", value: "discord", icon: ProviderIcons.discord },
  { label: "Bluesky", value: "bluesky", icon: ProviderIcons.bluesky },
  { label: "Mastodon", value: "mastodon", icon: ProviderIcons.mastodon },
  { label: "WhatsApp", value: "whatsapp", icon: ProviderIcons.whatsapp },
];

const twitterVariants: { label: string; value: TwitterVariant }[] = [
  { label: "Large", value: "large" },
  { label: "Compact", value: "compact" },
];

const mastodonVariants: { label: string; value: MastodonVariant }[] = [
  { label: "Compact", value: "compact" },
  { label: "Expanded", value: "expanded" },
];

const usage = `import { SocialPreview } from "react-og-preview";

// Import once in your app
import "react-og-preview/styles.css";

export function App() {
  return (
    <SocialPreview
      provider="twitter"
      variant="compact"
      url="https://example.com"
      title="My Article Title"
      description="A brief description..."
      image="https://example.com/og-image.jpg"
    />
  );
}
`;

// `provider` is a runtime value here, so TypeScript can't narrow
// `SocialPreviewProps` to the member that matches it.
function providerProps(
  provider: SocialPreviewProvider,
  variants: { twitter: TwitterVariant; mastodon: MastodonVariant },
) {
  return {
    provider,
    variant:
      provider === "twitter"
        ? variants.twitter
        : provider === "mastodon"
          ? variants.mastodon
          : undefined,
  } as SocialPreviewProps;
}

function normalizeUrl(input: string): string {
  const url = input.trim();
  if (!url) return "";
  // Add https:// if no protocol specified
  if (!/^https?:\/\//i.test(url)) {
    return `https://${url}`;
  }
  return url;
}

function ProviderIcon({ provider, className }: { provider: Provider; className?: string }) {
  return <provider.icon aria-hidden className={className} />;
}

function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2 id={id} className="mb-4 text-lg font-semibold tracking-tight">
      {title}
    </h2>
  );
}

function VariantSelect<Value extends string>({
  label,
  items,
  value,
  onValueChange,
}: {
  label: string;
  items: { label: string; value: Value }[];
  value: Value;
  onValueChange: (value: Value) => void;
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(v) => {
        if (v) onValueChange(v);
      }}
    >
      <SelectTrigger size="sm" aria-label={label}>
        <span className="flex items-center gap-1.5">
          <ProportionsIcon className="size-3 text-fg-muted" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function HeaderLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function HomePage() {
  const [provider, setProvider] = useState<SocialPreviewProvider>("twitter");
  const [twitterVariant, setTwitterVariant] = useState<TwitterVariant>("large");
  const [mastodonVariant, setMastodonVariant] = useState<MastodonVariant>("compact");
  const [url, setUrl] = useState("https://react.dev");
  const [title, setTitle] = useState("React");
  const [description, setDescription] = useState(
    "React is the library for web and native user interfaces. Build user interfaces out of individual pieces called components written in JavaScript. React is designed to let you seamlessly combine components written by independent people, teams, and organizations.",
  );
  const [image, setImage] = useState<ImageMetadata | string | null>(
    "https://react.dev/images/og-home.png",
  );
  const [imageUrl, setImageUrl] = useState("https://react.dev/images/og-home.png");
  const [video, setVideo] = useState<VideoMetadata | null>(null);
  const [audio, setAudio] = useState<AudioMetadata | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [audioUrl, setAudioUrl] = useState("");

  // Fetch preview state
  const [inputUrl, setInputUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentProvider = providers.find((p) => p.value === provider) ?? providers[0];
  const metadata = { url, title, description, image, video, audio };

  async function handleFetchPreview() {
    if (!inputUrl || loading) return;
    const normalizedUrl = normalizeUrl(inputUrl);
    setInputUrl(normalizedUrl);
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPreview({ data: normalizedUrl });
      setUrl(data.url);
      setTitle(data.title);
      setDescription(data.description ?? "");
      setImage(data.image);
      setImageUrl(typeof data.image === "string" ? data.image : (data.image?.url ?? ""));
      setVideo(data.video);
      setAudio(data.audio);
      setVideoUrl(data.video?.url ?? "");
      setAudioUrl(data.audio?.url ?? "");
      // Set Twitter variant based on the fetched twitter:card meta tag
      if (data.twitterCard) {
        setTwitterVariant(data.twitterCard === "summary_large_image" ? "large" : "compact");
      }
    } catch {
      setError("Couldn’t fetch that page. Check the URL and try again.");
    } finally {
      setLoading(false);
    }
  }

  // Debounced callbacks for media URL changes
  const debouncedSetImage = useDebouncedCallback((url: string) => {
    const normalized = normalizeUrl(url);
    if (normalized) {
      setImageUrl(normalized);
      setImage(normalized);
    } else {
      setImage(null);
    }
  }, 500);

  const debouncedSetVideo = useDebouncedCallback((url: string) => {
    const normalized = normalizeUrl(url);
    if (normalized) {
      setVideoUrl(normalized);
      setVideo({ url: normalized });
    } else {
      setVideo(null);
    }
  }, 500);

  const debouncedSetAudio = useDebouncedCallback((url: string) => {
    const normalized = normalizeUrl(url);
    if (normalized) {
      setAudioUrl(normalized);
      setAudio({ url: normalized });
    } else {
      setAudio(null);
    }
  }, 500);

  const handleImageUrlChange = useCallback(
    (newUrl: string) => {
      setImageUrl(newUrl);
      debouncedSetImage(newUrl);
    },
    [debouncedSetImage],
  );

  const handleVideoUrlChange = useCallback(
    (newUrl: string) => {
      setVideoUrl(newUrl);
      debouncedSetVideo(newUrl);
    },
    [debouncedSetVideo],
  );

  const handleAudioUrlChange = useCallback(
    (newUrl: string) => {
      setAudioUrl(newUrl);
      debouncedSetAudio(newUrl);
    },
    [debouncedSetAudio],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollHeader className="z-20">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <a
              href="/"
              className="flex items-center gap-2 rounded-sm text-md font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-fg shadow-button-primary">
                <LogoIcon className="size-3.5" />
              </span>
              react-og-preview
            </a>
            <Badge
              variant="muted"
              render={
                <a
                  href={NPM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Version ${version} on npm`}
                />
              }
              className="font-mono"
            >
              v{version}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <HeaderLink href={NPM_URL} label="npm">
              <NpmIcon />
            </HeaderLink>
            <HeaderLink href={REPO_URL} label="GitHub">
              <GitHubIcon />
            </HeaderLink>
            <ModeToggle />
          </div>
        </div>
      </ScrollHeader>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* Installation */}
        <section aria-labelledby="installation-title" className="pt-10 pb-16">
          <SectionHeading id="installation-title" title="Installation" />
          <PackageCommand command="react-og-preview" type="install" className="w-full max-w-md" />
        </section>

        {/* Playground */}
        <section aria-labelledby="playground-title" className="scroll-mt-20 pb-20" id="playground">
          <SectionHeading id="playground-title" title="Playground" />
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <Frame>
              <FrameHeader className="h-9">
                <FrameTitle className="text-sm">Metadata</FrameTitle>
              </FrameHeader>
              <FrameBody className="p-4">
                <FieldGroup>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleFetchPreview();
                    }}
                  >
                    <Field invalid={error !== null}>
                      <FieldLabel>Fetch from a URL</FieldLabel>
                      <InputGroup>
                        <InputGroupAddon>
                          <IconWorld />
                        </InputGroupAddon>
                        <InputGroupInput
                          value={inputUrl}
                          onChange={(e) => {
                            setInputUrl(e.target.value);
                            setError(null);
                          }}
                          placeholder="react.dev"
                          inputMode="url"
                          autoComplete="url"
                          spellCheck={false}
                        />
                        <InputGroupAddon align="inline-end">
                          <InputGroupButton
                            type="submit"
                            variant="default"
                            disabled={loading || !inputUrl}
                            focusableWhenDisabled
                            data-pending={loading || undefined}
                            aria-busy={loading || undefined}
                          >
                            <IconCloudDownload data-icon="inline-start" data-show="idle" />
                            <Spinner data-icon="inline-start" data-show="pending" />
                            Fetch
                          </InputGroupButton>
                        </InputGroupAddon>
                      </InputGroup>
                      {error && <FieldError match>{error}</FieldError>}
                    </Field>
                  </form>

                  <Separator className="my-0.5" />

                  <Field>
                    <FieldLabel>URL</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconLink />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com"
                        spellCheck={false}
                      />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel>Title</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Page title"
                      />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel>Description</FieldLabel>
                    <Textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Page description"
                      rows={4}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Image</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconPhoto />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={imageUrl}
                        onChange={(e) => handleImageUrlChange(e.target.value)}
                        placeholder="https://example.com/og-image.jpg"
                        spellCheck={false}
                      />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel optional>Video</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconMovie />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={videoUrl}
                        onChange={(e) => handleVideoUrlChange(e.target.value)}
                        placeholder="https://example.com/video.mp4"
                        spellCheck={false}
                      />
                    </InputGroup>
                  </Field>
                  <Field>
                    <FieldLabel optional>Audio</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <IconMusic />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={audioUrl}
                        onChange={(e) => handleAudioUrlChange(e.target.value)}
                        placeholder="https://example.com/audio.mp3"
                        spellCheck={false}
                      />
                    </InputGroup>
                  </Field>
                </FieldGroup>
              </FrameBody>
            </Frame>

            <Frame className="lg:sticky lg:top-18">
              <FrameHeader className="h-9">
                <FrameTitle className="text-sm">Preview</FrameTitle>
                <FrameActions className="gap-1.5">
                  {provider === "twitter" && (
                    <VariantSelect
                      label="Card size"
                      items={twitterVariants}
                      value={twitterVariant}
                      onValueChange={setTwitterVariant}
                    />
                  )}
                  {provider === "mastodon" && (
                    <VariantSelect
                      label="Card layout"
                      items={mastodonVariants}
                      value={mastodonVariant}
                      onValueChange={setMastodonVariant}
                    />
                  )}
                  <Select
                    items={providers}
                    value={provider}
                    onValueChange={(v) => {
                      if (v) setProvider(v);
                    }}
                  >
                    <SelectTrigger size="sm" aria-label="Platform">
                      <span className="flex items-center gap-1.5">
                        <ProviderIcon provider={currentProvider} className="size-3 text-fg-muted" />
                        <SelectValue />
                      </span>
                    </SelectTrigger>
                    <SelectContent align="start" alignItemWithTrigger={false}>
                      {providers.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          <ProviderIcon provider={p} className="text-fg-muted" />
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FrameActions>
              </FrameHeader>
              <FrameBody className="flex min-h-96 items-center justify-center p-4 sm:p-8">
                <div className="w-full max-w-[520px]">
                  <SocialPreview
                    {...providerProps(provider, {
                      twitter: twitterVariant,
                      mastodon: mastodonVariant,
                    })}
                    {...metadata}
                  />
                </div>
              </FrameBody>
            </Frame>
          </div>
        </section>

        {/* All platforms */}
        <section aria-labelledby="platforms-title" className="pb-20">
          <SectionHeading id="platforms-title" title="All platforms" />
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {providers.map((p) => (
              <div key={p.value} className="flex min-w-0 flex-col gap-3">
                <h3 className="flex items-center gap-2 text-sm font-medium">
                  <ProviderIcon provider={p} className="size-3.5 text-fg-muted" />
                  {p.label}
                </h3>
                <SocialPreview
                  {...providerProps(p.value, { twitter: "compact", mastodon: "compact" })}
                  {...metadata}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Usage */}
        <section aria-labelledby="usage-title" className="pb-24">
          <SectionHeading id="usage-title" title="Usage" />
          <CodeBlock language="tsx" code={usage} className="max-w-3xl">
            <CodeBlockHeader>
              <CodeBlockTitle>App.tsx</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopy />
              </CodeBlockActions>
            </CodeBlockHeader>
          </CodeBlock>
        </section>
      </main>

      <footer className="border-t-[0.5px] border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Not affiliated with any of the platforms shown.</p>
          <p className="flex gap-4">
            <Link href={`${REPO_URL}/blob/main/LICENSE`} variant="plain">
              MIT License
            </Link>
            <Link href={REPO_URL} variant="plain">
              GitHub
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
