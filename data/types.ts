export type PersonId =
  | "anukalpa"
  | "avinash"
  | "avni"
  | "ayat"
  | "krutarth"
  | "mohith";

export type Person = {
  id: PersonId;
  name: string;
  catchphrase: string;
  cutout: string;
  accent: string;
  tilt: number;
};

export type Letter = {
  personId: PersonId;
  password: string;
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
};

export type ArchiveFolder = {
  id: string;
  title: string;
  date: string;
  caption: string;
  driveUrl?: string;
  color: "yellow" | "blue" | "pink" | "green";
  fileCount: string;
};

export type Award = {
  personId: PersonId;
  title: string;
  blurb: string;
  icon: "drama" | "crown" | "medal" | "flame" | "carrot" | "shuffle";
};
