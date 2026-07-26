import type { ArchiveFolder } from "./types";

export const archiveFolders: ArchiveFolder[] = [
  {
    id: "church-street",
    title: "Church Street",
    date: "City chapter",
    caption: "City lights, questionable poses, and a camera roll full of evidence.",
    driveUrl:
      "https://drive.google.com/drive/folders/1ecwSKRzxjpo8heI4sob4lr35mLhTVyQ1?usp=sharing",
    color: "yellow",
    fileCount: "open in Drive",
  },
  {
    id: "hole-in-the-wall",
    title: "Hole in the Wall",
    date: "Cafe files",
    caption: "Good food, better company, and absolutely no indoor voices.",
    driveUrl:
      "https://drive.google.com/drive/folders/1ejIu6hqL8n4xR2VhJ3WFbfyiN6nXa1N2?usp=sharing",
    color: "blue",
    fileCount: "open in Drive",
  },
  {
    id: "nandi-hills",
    title: "Nandi Hills",
    date: "Sunrise chapter",
    caption: "Too early, too cold, completely worth the camera roll.",
    driveUrl:
      "https://drive.google.com/drive/folders/11A6XUJokDE98fAFaUoeCiHLY8DGY5pJk?usp=sharing",
    color: "pink",
    fileCount: "open in Drive",
  },
  {
    id: "ooty",
    title: "Ooty",
    date: "Trip archive",
    caption: "Cold air, long roads, and enough footage for a documentary.",
    driveUrl:
      "https://drive.google.com/drive/folders/1hDDYHLxwHeYgEq84PJo_2c3YPfKaNNJi?usp=sharing",
    color: "green",
    fileCount: "open in Drive",
  },
  {
    id: "pyramid-valley",
    title: "Pyramid Valley",
    date: "Day-trip archive",
    caption: "Peaceful surroundings, deeply unpeaceful group behaviour.",
    driveUrl:
      "https://drive.google.com/drive/folders/14bGLhSflIt-ym22BQxVQvEZj8ft7O2XE?usp=sharing",
    color: "yellow",
    fileCount: "open in Drive",
  },
  {
    id: "cafe-hopping",
    title: "Cafe Hopping",
    date: "Caffeine chronicles",
    caption: "Multiple cafes, many photos, one increasingly serious coffee problem.",
    driveUrl:
      "https://drive.google.com/drive/folders/1_S7cPGcvtKvudhGQTqyjhT5kc91HGUYj?usp=sharing",
    color: "blue",
    fileCount: "open in Drive",
  },
  {
    id: "board4bored",
    title: "Board4Bored",
    date: "Game-night files",
    caption: "Friendships tested, rules debated, winners still under investigation.",
    driveUrl:
      "https://drive.google.com/drive/folders/1FO483vKPe82AH8XhBIRE5mFu3vueaM1-?usp=sharing",
    color: "pink",
    fileCount: "open in Drive",
  },
  {
    id: "art-gallery",
    title: "Art Gallery",
    date: "Culture, allegedly",
    caption: "Admiring the art while quietly becoming part of the exhibition.",
    driveUrl:
      "https://drive.google.com/drive/folders/1yAn0PmT4AXBC9ZLDaNNEz2T1DXF0gJ0f?usp=sharing",
    color: "green",
    fileCount: "open in Drive",
  },
  {
    id: "unhinged-shi",
    title: "Unhinged Shi",
    date: "Still-image evidence",
    caption: "No context, no explanations, just historically important nonsense.",
    driveUrl:
      "https://drive.google.com/drive/folders/1FYtxOgjYuk1O_61YYGI6wDYUpr5BvhPx?usp=sharing",
    color: "yellow",
    fileCount: "open in Drive",
  },
  {
    id: "unhinged-shi-motion",
    title: "Unhinged Shi: In Motion",
    date: "Video evidence",
    caption: "The same chaos, now moving and significantly harder to deny.",
    driveUrl:
      "https://drive.google.com/drive/folders/1UkTTd_72-LHU8fMbEGBg5W8ElJcPQRSj?usp=sharing",
    color: "blue",
    fileCount: "open in Drive",
  },
];

// Use a separate Drive folder with Editor access for contributions.
// Keeping it separate from the read-only archive prevents accidental deletions.
export const contributionDrop = {
  driveUrl:
    "https://drive.google.com/drive/folders/1ADb36Fuhak3FbcHyfemRLG0NLNX1T2yL?usp=sharing",
  folderName: "INCOMING_FROM_THE_GANG",
  helperText: "Your contribution folder link will go here.",
};
