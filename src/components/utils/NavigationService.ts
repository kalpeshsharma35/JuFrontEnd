// src/utils/NavigationService.ts
let navigateFn: (path: string) => void;

export const setNavigate = (nav: (path: string) => void) => {
  navigateFn = nav;
};

export const navigateTo = (path: string) => {
  if (navigateFn) {
    navigateFn(path);
  } else {
    console.error("🚨 navigateTo called before it's initialized!");
  }
};
