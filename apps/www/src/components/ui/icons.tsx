import * as React from "react";

// Icons from Tabler Icons (https://tabler.io/icons), MIT License, Copyright (c) 2020-2026 Paweł Kuna.

function Icon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

function AlertOctagonIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 9.101v5.798c0 .53 .211 1.039 .586 1.415l4.1 4.1c.375 .375 .884 .586 1.415 .586h5.799c.53 0 1.039 -.211 1.414 -.586l4.1 -4.1c.375 -.375 .586 -.884 .586 -1.415v-5.798c0 -.53 -.211 -1.039 -.586 -1.415l-4.1 -4.1c-.375 -.375 -.884 -.586 -1.414 -.586l-5.799 0c-.53 0 -1.039 .211 -1.415 .586l-4.1 4.1c-.375 .375 -.586 .884 -.586 1.415" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </Icon>
  );
}

function AlertTriangleIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M12 9v4" />
      <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0" />
      <path d="M12 16h.01" />
    </Icon>
  );
}

function ArrowBarToUpIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M12 10l0 10" />
      <path d="M12 10l4 4" />
      <path d="M12 10l-4 4" />
      <path d="M4 4l16 0" />
    </Icon>
  );
}

function ArrowsHorizontalIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M7 8l-4 4l4 4" />
      <path d="M17 8l4 4l-4 4" />
      <path d="M3 12l18 0" />
    </Icon>
  );
}

function ArrowsMoveVerticalIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M9 18l3 3l3 -3" />
      <path d="M12 15v6" />
      <path d="M15 6l-3 -3l-3 3" />
      <path d="M12 3v6" />
    </Icon>
  );
}

function ArrowUpIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M12 5l0 14" />
      <path d="M18 11l-6 -6" />
      <path d="M6 11l6 -6" />
    </Icon>
  );
}

function ArrowUpRightIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M17 7l-10 10" />
      <path d="M8 7l9 0l0 9" />
    </Icon>
  );
}

function BanIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M5.7 5.7l12.6 12.6" />
    </Icon>
  );
}

function CalendarIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M4 11h16" />
    </Icon>
  );
}

function CheckIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M5 12l5 5l10 -10" />
    </Icon>
  );
}

function ChevronDownIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M6 9l6 6l6 -6" />
    </Icon>
  );
}

function ChevronLeftIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M15 6l-6 6l6 6" />
    </Icon>
  );
}

function ChevronRightIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M9 6l6 6l-6 6" />
    </Icon>
  );
}

function ChevronUpIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M6 15l6 -6l6 6" />
    </Icon>
  );
}

function CircleCheckIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M9 12l2 2l4 -4" />
    </Icon>
  );
}

function CircleDashedIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M8.56 3.69a9 9 0 0 0 -2.92 1.95" />
      <path d="M3.69 8.56a9 9 0 0 0 -.69 3.44" />
      <path d="M3.69 15.44a9 9 0 0 0 1.95 2.92" />
      <path d="M8.56 20.31a9 9 0 0 0 3.44 .69" />
      <path d="M15.44 20.31a9 9 0 0 0 2.92 -1.95" />
      <path d="M20.31 15.44a9 9 0 0 0 .69 -3.44" />
      <path d="M20.31 8.56a9 9 0 0 0 -1.95 -2.92" />
      <path d="M15.44 3.69a9 9 0 0 0 -3.44 -.69" />
    </Icon>
  );
}

function CircleXIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M10 10l4 4m0 -4l-4 4" />
    </Icon>
  );
}

function ClockIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
      <path d="M12 7v5l3 3" />
    </Icon>
  );
}

function CopyIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" />
      <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />
    </Icon>
  );
}

function DotsIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M18 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
    </Icon>
  );
}

function DownloadIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
      <path d="M7 11l5 5l5 -5" />
      <path d="M12 4l0 12" />
    </Icon>
  );
}

function EyeIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
      <path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
    </Icon>
  );
}

function EyeOffIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M10.585 10.587a2 2 0 0 0 2.829 2.828" />
      <path d="M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87" />
      <path d="M3 3l18 18" />
    </Icon>
  );
}

function FileIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
    </Icon>
  );
}

function FileMusicIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
      <path d="M10 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M12 16l0 -5l2 1" />
    </Icon>
  );
}

function FileTextIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
      <path d="M9 9l1 0" />
      <path d="M9 13l6 0" />
      <path d="M9 17l6 0" />
    </Icon>
  );
}

function FileZipIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M6 20.735a2 2 0 0 1 -1 -1.735v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2h-1" />
      <path d="M11 17a2 2 0 0 1 2 2v2a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-2a2 2 0 0 1 2 -2" />
      <path d="M11 5l-1 0" />
      <path d="M13 7l-1 0" />
      <path d="M11 9l-1 0" />
      <path d="M13 11l-1 0" />
      <path d="M11 13l-1 0" />
      <path d="M13 15l-1 0" />
    </Icon>
  );
}

function Filter2Icon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 6h16" />
      <path d="M6 12h12" />
      <path d="M9 18h6" />
    </Icon>
  );
}

function FoldIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M12 3v6l3 -3m-6 0l3 3" />
      <path d="M12 21v-6l3 3m-6 0l3 -3" />
      <path d="M4 12l1 0" />
      <path d="M9 12l1 0" />
      <path d="M14 12l1 0" />
      <path d="M19 12l1 0" />
    </Icon>
  );
}

function GripVerticalIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M8 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M8 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M8 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M14 5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M14 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
      <path d="M14 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" />
    </Icon>
  );
}

function InfoCircleIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
      <path d="M12 9h.01" />
      <path d="M11 12h1v4h1" />
    </Icon>
  );
}

function LinkIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M9 15l6 -6" />
      <path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" />
      <path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />
    </Icon>
  );
}

function MinusIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M5 12l14 0" />
    </Icon>
  );
}

function MovieIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2l0 -12" />
      <path d="M8 4l0 16" />
      <path d="M16 4l0 16" />
      <path d="M4 8l4 0" />
      <path d="M4 16l4 0" />
      <path d="M4 12l16 0" />
      <path d="M16 8l4 0" />
      <path d="M16 16l4 0" />
    </Icon>
  );
}

function PaperclipIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M15 7l-6.5 6.5a1.5 1.5 0 0 0 3 3l6.5 -6.5a3 3 0 0 0 -6 -6l-6.5 6.5a4.5 4.5 0 0 0 9 9l6.5 -6.5" />
    </Icon>
  );
}

function PencilIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" />
      <path d="M13.5 6.5l4 4" />
    </Icon>
  );
}

function PhotoIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M15 8h.01" />
      <path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12" />
      <path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" />
      <path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" />
    </Icon>
  );
}

function PhotoOffIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M15 8h.01" />
      <path d="M7 3h11a3 3 0 0 1 3 3v11m-.856 3.099a2.991 2.991 0 0 1 -2.144 .901h-12a3 3 0 0 1 -3 -3v-12c0 -.845 .349 -1.608 .91 -2.153" />
      <path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" />
      <path d="M16.33 12.338c.574 -.054 1.155 .166 1.67 .662l3 3" />
      <path d="M3 3l18 18" />
    </Icon>
  );
}

function PlayerPauseIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12" />
      <path d="M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1l0 -12" />
    </Icon>
  );
}

function PlayerPlayIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M7 4v16l13 -8l-13 -8" />
    </Icon>
  );
}

function PlusIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M12 5l0 14" />
      <path d="M5 12l14 0" />
    </Icon>
  );
}

function RefreshIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
      <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
    </Icon>
  );
}

function SearchIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
      <path d="M21 21l-6 -6" />
    </Icon>
  );
}

function SquareIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14" />
    </Icon>
  );
}

function TerminalIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M5 7l5 5l-5 5" />
      <path d="M12 19l7 0" />
    </Icon>
  );
}

function TextWrapIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 6l16 0" />
      <path d="M4 18l5 0" />
      <path d="M4 12h13a3 3 0 0 1 0 6h-4l2 -2m0 4l-2 -2" />
    </Icon>
  );
}

function UploadIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
      <path d="M7 9l5 -5l5 5" />
      <path d="M12 4l0 12" />
    </Icon>
  );
}

function XIcon(props: React.ComponentProps<"svg">) {
  return (
    <Icon {...props}>
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </Icon>
  );
}

export {
  AlertOctagonIcon,
  AlertTriangleIcon,
  ArrowBarToUpIcon,
  ArrowsHorizontalIcon,
  ArrowsMoveVerticalIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  BanIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  ClockIcon,
  CopyIcon,
  DotsIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  FileIcon,
  FileMusicIcon,
  FileTextIcon,
  FileZipIcon,
  Filter2Icon,
  FoldIcon,
  GripVerticalIcon,
  InfoCircleIcon,
  LinkIcon,
  MinusIcon,
  MovieIcon,
  PaperclipIcon,
  PencilIcon,
  PhotoIcon,
  PhotoOffIcon,
  PlayerPauseIcon,
  PlayerPlayIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  SquareIcon,
  TerminalIcon,
  TextWrapIcon,
  UploadIcon,
  XIcon,
};
