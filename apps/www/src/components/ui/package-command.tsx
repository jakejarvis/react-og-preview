"use client";

import { DirectionProvider } from "@base-ui/react/direction-provider";
import type { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import * as React from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { Frame, FrameAction, FrameActions, FrameBody, FrameHeader } from "@/components/ui/frame";
import { TerminalIcon } from "@/components/ui/icons";
import { ScrollArea, ScrollAreaScrollbar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type PackageCommandChangeEventDetails = TabsPrimitive.Root.ChangeEventDetails;

type PackageManagerLogoVariant = "color" | "mono";

type LogoProps = React.ComponentProps<"svg"> & { variant?: PackageManagerLogoVariant };

function NpmLogo({ variant = "color", ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        fill={variant === "mono" ? "currentColor" : "#e53935"}
        d="M4 4v24h24V4Zm20 20h-4V12h-4v12H8V8h16Z"
      />
    </svg>
  );
}

function PnpmLogo({ variant = "color", ...props }: LogoProps) {
  const mono = variant === "mono";
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        fill={mono ? "currentColor" : undefined}
        className={mono ? undefined : "fill-[#4e4e4e] dark:fill-[#e0e0e0]"}
        d="M2 22h8v8H2zm10 0h8v8h-8zm10 0h8v8h-8zM12 12h8v8h-8z"
      />
      <path
        fill={mono ? "currentColor" : "#ffb300"}
        d="M2 2h8v8H2zm10 0h8v8h-8zm10 0h8v8h-8zm0 10h8v8h-8z"
      />
    </svg>
  );
}

function YarnLogo({ variant = "color", ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <path
        fill={variant === "mono" ? "currentColor" : "#0288d1"}
        d="M27.575 23.967a9.9 9.9 0 0 0-3.751 1.726a22.6 22.6 0 0 1-5.537 2.504a1.55 1.55 0 0 1-.931.52a59 59 0 0 1-6.11.548c-1.102.008-1.777-.282-1.965-.735a1.49 1.49 0 0 1 .82-1.965a3.6 3.6 0 0 1-.486-.359c-.163-.162-.334-.487-.385-.367c-.213.52-.324 1.794-.897 2.366c-.786.795-2.273.53-3.153.069c-.965-.513.069-1.718.069-1.718a.69.69 0 0 1-.94-.324a4.6 4.6 0 0 1-.632-2.794a5.2 5.2 0 0 1 1.674-2.76a8.84 8.84 0 0 1 .624-4.17a9.9 9.9 0 0 1 3-3.469S7.136 11.015 7.82 9.177c.444-1.196.623-1.187.769-1.239a3.44 3.44 0 0 0 1.375-.811a4.99 4.99 0 0 1 4.178-1.607s1.094-3.357 2.12-2.7a17.4 17.4 0 0 1 1.452 2.735s1.213-.71 1.35-.445a10.74 10.74 0 0 1 .495 5.81a13.3 13.3 0 0 1-2.46 5.127c-.129.214 1.47.889 2.477 3.683c.932 2.554.103 4.699.248 4.938c.026.043.034.06.034.06s1.068.085 3.213-1.24a8.05 8.05 0 0 1 4.05-1.52a1.026 1.026 0 0 1 .453 2Z"
      />
    </svg>
  );
}

function BunLogo({ variant = "color", ...props }: LogoProps) {
  const mono = variant === "mono";
  const ink = mono ? "currentColor" : "#37474f";
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" {...props}>
      {!mono && (
        <path
          fill="#fff8e1"
          d="M15.696 27.002a13.73 13.73 0 0 1-9.071-3.062a8.86 8.86 0 0 1-3.6-6.505c-.252-5.091 3.813-7.747 8.748-10.455c.28-.165.537-.322.793-.48a7.8 7.8 0 0 1 3.52-1.5a2 2 0 0 1 .695.118a14.8 14.8 0 0 1 2.95 1.576c.972.6 2.182 1.348 3.707 2.173a10.14 10.14 0 0 1 5.274 6.147A8.8 8.8 0 0 1 29 17.035a8.15 8.15 0 0 1-2.525 5.959a15.6 15.6 0 0 1-10.778 4.008Z"
        />
      )}
      <path
        fill={ink}
        d="M16.087 6a1 1 0 0 1 .358.06l.038.013l.037.012a14.5 14.5 0 0 1 2.684 1.46a72 72 0 0 0 3.767 2.205a9.17 9.17 0 0 1 4.767 5.493A8 8 0 0 1 28 17.055a7.18 7.18 0 0 1-2.234 5.233a14.6 14.6 0 0 1-10.07 3.714a12.74 12.74 0 0 1-8.415-2.816l-.027-.024l-.029-.023a7.98 7.98 0 0 1-3.202-5.758c-.223-4.516 3.431-6.89 8.231-9.525l.027-.015l.027-.015q.389-.231.783-.474A7.4 7.4 0 0 1 16.087 6m0-2c-1.618 0-3.248 1.19-4.795 2.103c-4.52 2.481-9.56 5.41-9.267 11.376a9.9 9.9 0 0 0 3.942 7.215a14.77 14.77 0 0 0 9.73 3.308c7.122 0 14.335-4.134 14.303-10.957a9.6 9.6 0 0 0-.322-2.29a11.16 11.16 0 0 0-5.764-6.768c-3.495-1.89-5.242-3.326-6.798-3.811A3 3 0 0 0 16.086 4Z"
      />
      <path
        fill={ink}
        d="M19.855 20.236A.8.8 0 0 0 19.26 20h-6.514a.8.8 0 0 0-.596.236a.51.51 0 0 0-.137.463a4.37 4.37 0 0 0 1.641 2.339a4.2 4.2 0 0 0 2.349.926a4.2 4.2 0 0 0 2.343-.926a4.37 4.37 0 0 0 1.642-2.339a.5.5 0 0 0-.132-.463Z"
      />
      {!mono && <ellipse cx="22.5" cy="18.5" fill="#f8bbd0" rx="2.5" ry="1.5" />}
      {!mono && <ellipse cx="9.5" cy="18.5" fill="#f8bbd0" rx="2.5" ry="1.5" />}
      <circle cx="10" cy="16" r="2" fill={ink} />
      <circle cx="22" cy="16" r="2" fill={ink} />
      {!mono && (
        <>
          <path fill="#455a64" d="M9.996 18A2 2 0 1 0 8 15.996V16a2 2 0 0 0 1.996 2" />
          <circle cx="9" cy="15" r="1" fill="#fafafa" />
          <circle cx="21" cy="15" r="1" fill="#fafafa" />
        </>
      )}
    </svg>
  );
}

const VITE_PLUS_BACKGROUND =
  "m29.884 6.146l-13.142 23.5a.714.714 0 0 1-1.244.005L2.096 6.148a.714.714 0 0 1 .746-1.057l13.156 2.352a.7.7 0 0 0 .253 0l12.881-2.348a.714.714 0 0 1 .752 1.05z";
const VITE_PLUS_BOLT =
  "M22.264 2.007L12.54 3.912a.36.36 0 0 0-.288.33l-.598 10.104a.357.357 0 0 0 .437.369l2.707-.625a.357.357 0 0 1 .43.42l-.804 3.939a.357.357 0 0 0 .454.413l1.672-.508a.357.357 0 0 1 .454.414l-1.279 6.187c-.08.387.435.598.65.267l.143-.222l7.925-15.815a.357.357 0 0 0-.387-.51l-2.787.537a.357.357 0 0 1-.41-.45l1.818-6.306a.357.357 0 0 0-.412-.45";

function VitePlusLogo({ variant = "color", ...props }: LogoProps) {
  const id = React.useId();

  if (variant === "mono") {
    return (
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
        <mask id={`${id}-cutout`} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
          <rect width="32" height="32" fill="white" />
          <path
            d={VITE_PLUS_BOLT}
            fill="black"
            stroke="black"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </mask>
        <path fill="currentColor" mask={`url(#${id}-cutout)`} d={VITE_PLUS_BACKGROUND} />
        <path fill="currentColor" d={VITE_PLUS_BOLT} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path fill={`url(#${id}-bolt-bg)`} d={VITE_PLUS_BACKGROUND} />
      <path fill={`url(#${id}-bolt)`} d={VITE_PLUS_BOLT} />
      <defs>
        <linearGradient
          id={`${id}-bolt-bg`}
          x1="6"
          x2="235"
          y1="33"
          y2="344"
          gradientTransform="translate(1.34 1.894)scale(.07142)"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#41d1ff" />
          <stop offset="1" stopColor="#bd34fe" />
        </linearGradient>
        <linearGradient
          id={`${id}-bolt`}
          x1="194.651"
          x2="236.076"
          y1="8.818"
          y2="292.989"
          gradientTransform="translate(1.34 1.894)scale(.07142)"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ffea83" />
          <stop offset=".083" stopColor="#ffdd35" />
          <stop offset="1" stopColor="#ffa800" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const packageManagers = [
  { id: "pnpm", Logo: PnpmLogo, execute: "pnpm dlx", install: "pnpm add", run: "pnpm" },
  { id: "npm", Logo: NpmLogo, execute: "npx", install: "npm install", run: "npm run" },
  { id: "yarn", Logo: YarnLogo, execute: "yarn dlx", install: "yarn add", run: "yarn" },
  { id: "bun", Logo: BunLogo, execute: "bunx --bun", install: "bun add", run: "bun run" },
  { id: "vp", Logo: VitePlusLogo, execute: "vpx", install: "vp add", run: "vp run" },
] as const;

type PackageManager = (typeof packageManagers)[number]["id"];

type PackageCommandType = "execute" | "install" | "run";

function isPackageManager(value: unknown): value is PackageManager {
  return packageManagers.some((manager) => manager.id === value);
}

function packageManagerOf(manager: PackageManager) {
  return packageManagers.find(({ id }) => id === manager) ?? packageManagers[0];
}

function getPackageCommand(
  manager: PackageManager,
  command: string,
  type: PackageCommandType = "execute",
) {
  const prefix = packageManagerOf(manager)[type];
  return `${prefix} ${command}`;
}

function occurrenceKeys(values: string[]) {
  const seen = new Map<string, number>();
  return values.map((value) => {
    const count = seen.get(value) ?? 0;
    seen.set(value, count + 1);
    return `${count}:${value}`;
  });
}

function CommandToken({
  token,
  index,
  type,
}: {
  token: string;
  index: number;
  type: PackageCommandType;
}) {
  if (token.startsWith("-")) return <span className="text-syntax-constant">{token}</span>;

  const equals = token.indexOf("=");
  if (equals > 0) {
    return (
      <>
        {token.slice(0, equals)}
        <span className="text-syntax-keyword">=</span>
        <span className="text-syntax-string">{token.slice(equals + 1)}</span>
      </>
    );
  }

  if (type === "install" || (type === "execute" && index === 0))
    return <span className="text-syntax-number">{token}</span>;
  if (/^[\w-]+$/.test(token)) return token;
  return <span className="text-syntax-string">{token}</span>;
}

type PackageCommandProps = Omit<
  React.ComponentProps<typeof Tabs>,
  "value" | "defaultValue" | "onValueChange" | "orientation" | "children" | "onCopy"
> & {
  /** The command after the package manager's own, such as `shadcn@latest add button`. */
  command: string;
  /**
   * How each package manager runs the command: `execute` runs a package without installing it,
   * `install` adds packages to the project, and `run` runs a script from `package.json`.
   */
  type?: PackageCommandType;
  /** Whether the package managers' logos render in their own colors or in the tab's text color. */
  iconVariant?: PackageManagerLogoVariant;
  /** The package manager shown, when it's controlled, such as to share one choice between commands or to remember it. */
  value?: PackageManager;
  /**
   * The package manager shown at first, when `value` isn't controlled.
   * @default "pnpm"
   */
  defaultValue?: PackageManager;
  /** Called with the package manager when a user picks its tab. Calling `eventDetails.cancel()` keeps the current one shown. */
  onValueChange?: (value: PackageManager, eventDetails: PackageCommandChangeEventDetails) => void;
  /** How long the copied or failed state lasts before it resets, in milliseconds. */
  resetAfter?: number;
  /** Called with the shown package manager's full command once it's on the clipboard. */
  onCopy?: (value: string) => void;
  /**
   * The accessible name of the package manager tabs.
   * @default "Package manager"
   */
  listLabel?: string;
  /**
   * The accessible name of the copy button, which its tooltip shows too.
   * @default "Copy command"
   */
  copyLabel?: string;
};

function PackageCommand({
  command,
  type = "execute",
  iconVariant = "color",
  value,
  defaultValue = "pnpm",
  onValueChange,
  resetAfter,
  onCopy,
  listLabel = "Package manager",
  copyLabel = "Copy command",
  className,
  ...props
}: PackageCommandProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const packageManager = value ?? uncontrolledValue;

  return (
    <Tabs
      data-slot="package-command"
      value={packageManager}
      onValueChange={(next, eventDetails) => {
        if (!isPackageManager(next)) return;
        onValueChange?.(next, eventDetails);
        if (!eventDetails.isCanceled) setUncontrolledValue(next);
      }}
      render={<Frame />}
      className={cn("gap-0", className)}
      {...props}
    >
      <FrameHeader
        data-slot="package-command-header"
        className="gap-1.5 ps-0 pe-0.5 pb-0.5 [--scroll-fade-size:1rem]"
      >
        <TabsList
          data-slot="package-command-list"
          size="sm"
          aria-label={listLabel}
          translate="no"
          className="h-9 gap-0.5 px-1.5 [--tabs-radius:max(var(--radius-xs),calc(var(--radius-md)-4px))]"
        >
          {packageManagers.map(({ id, Logo }) => (
            <TabsTrigger
              key={id}
              data-slot="package-command-trigger"
              value={id}
              className="text-xs font-medium"
            >
              <Logo variant={iconVariant} className="size-3.5" />
              {id}
            </TabsTrigger>
          ))}
        </TabsList>
        <FrameActions>
          <CopyButton
            value={getPackageCommand(packageManager, command, type)}
            resetAfter={resetAfter}
            onCopy={onCopy}
            aria-label={copyLabel}
            render={<FrameAction />}
            className="rounded-[max(var(--radius-xs),calc(var(--radius-md)-4px))]"
          />
        </FrameActions>
      </FrameHeader>
      {packageManagers.map(({ id }) => (
        <TabsContent
          key={id}
          data-slot="package-command-content"
          value={id}
          tabIndex={-1}
          render={<FrameBody />}
          className="font-mono leading-5.5 focus-visible:outline-offset-0"
        >
          <DirectionProvider direction="ltr">
            <ScrollArea dir="ltr" className="[--scroll-fade-size:1rem]">
              <code
                translate="no"
                data-slot="package-command-code"
                className="flex w-fit min-w-full items-center gap-2.5 px-3 py-2.5 whitespace-pre text-fg"
              >
                <TerminalIcon className="size-4 shrink-0 text-fg-dim" />
                <span>
                  <PackageCommandText manager={id} command={command} type={type} />
                </span>
              </code>
              <ScrollAreaScrollbar orientation="horizontal" />
            </ScrollArea>
          </DirectionProvider>
        </TabsContent>
      ))}
    </Tabs>
  );
}

type PackageCommandTextProps = {
  /** The package manager to write the command for. */
  manager: PackageManager;
  /** The command after the package manager's own. */
  command: string;
  /** How the package manager runs the command. */
  type?: PackageCommandType;
};

function PackageCommandText({ manager, command, type = "execute" }: PackageCommandTextProps) {
  const [binary, ...rest] = packageManagerOf(manager)[type].split(" ");
  const restKeys = occurrenceKeys(rest);
  const tokens = command.trim().split(/(\s+)/);
  const tokenKeys = occurrenceKeys(tokens);

  return (
    <>
      <span className="text-syntax-function">{binary}</span>
      {rest.map((word, i) => (
        <React.Fragment key={restKeys[i]}>
          {" "}
          {word.startsWith("-") ? <span className="text-syntax-constant">{word}</span> : word}
        </React.Fragment>
      ))}{" "}
      {tokens.map((token, i) =>
        i % 2 ? token : <CommandToken key={tokenKeys[i]} token={token} index={i / 2} type={type} />,
      )}
    </>
  );
}

export {
  PackageCommand,
  PackageCommandText,
  getPackageCommand,
  packageManagers,
  type PackageManagerLogoVariant,
  type PackageCommandType,
  type PackageManager,
  type PackageCommandProps,
  type PackageCommandTextProps,
  type PackageCommandChangeEventDetails,
};
