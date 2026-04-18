import ICONS from "@/assets/icons";
import { ROUTES } from "./routes";

export const SIDEBAR = [
  {
     icons: {
        default: ICONS.sidebar.userManagement.inactive,
        filled: ICONS.sidebar.userManagement.active,
      },
    label: "User Management",
    path: ROUTES.dashboard.userManagement,
  },
  {
     icons: {
        default: ICONS.sidebar.advisors.inactive,
        filled: ICONS.sidebar.advisors.active,
      },
    label: "Explore Content Management",
    path: ROUTES.dashboard.exploreContentManagement.home,
    hasSubmenu: true,
    submenu: [
      {
        label: "Manage Categories",
        path: ROUTES.dashboard.exploreContentManagement.categories,
        subItems: [
          { label: "Add / Edit / Remove Category", path: "/explore-content/categories/manage" },
          { label: "Assign Illustrations / Titles", path: "/explore-content/categories/assign" },
        ]
      },
      {
        label: "Manage Subcategories",
        path: ROUTES.dashboard.exploreContentManagement.subcategories,
        subItems: [
          { label: "Add / Edit / Remove Subcategory", path: "/explore-content/subcategories/manage" },
          { label: "Assign to Parent Category", path: "/explore-content/subcategories/assign" },
        ]
      },
      {
        label: "Manage Sessions",
        path: ROUTES.dashboard.exploreContentManagement.sessions,
        subItems: [
          { label: "Add / Edit / Remove Session", path: "/explore-content/sessions/manage" },
          { label: "Upload Media (Audio / Video / Text)", path: "/explore-content/sessions/upload" },
          { label: "Add Duration + Keywords + Tags", path: "/explore-content/sessions/metadata" },
          { label: "Publish / Unpublish", path: "/explore-content/sessions/publish" },
        ]
      },
    ]
  },
  {
    icons: {
      default: ICONS.sidebar.challengeManagement.inactive,
      filled: ICONS.sidebar.challengeManagement.active,
    },
    label: "Journey Content Management",
    path: ROUTES.dashboard.journeyContentManagement,
    hasSubmenu: true,
    submenu: [
      {
        label: "Program Themes",
        path: "/journey-content/weekly-themes",
        subItems: [
          { label: "Add / Edit / Remove Program Theme", path: "/journey-content/weekly-themes/manage" },
          { label: "Assign Duration (Start-End Week)", path: "/journey-content/weekly-themes/duration" },
          { label: "Tag Theme (Calming, Healing, etc.)", path: "/journey-content/weekly-themes/tags" },
        ]
      },
      {
        label: "User Analytics",
        path: "/journey-content/user-analytics",
        subItems: [
          { label: "Progress Stats", path: "/journey-content/user-analytics#progress" },
          { label: "Health Metrics", path: "/journey-content/user-analytics#health" },
        ]
      },
      {
        label: "Reflections & Gratitude",
        path: "/journey-content/reflections"
      },
      {
        label: "Streak Modal",
        path: "/journey-content/streak-modal",
        subItems: [
          { label: "Add / Edit Modal Title & Content", path: "/journey-content/streak-modal/content" },
          { label: "Configure Trigger Logic (Days Completed)", path: "/journey-content/streak-modal/triggers" },
        ]
      },
      {
        label: "Journey Data Sync",
        path: "/journey-content/data-sync",
        hasSubmenu: true,
        submenu: [
          {
            label: "Data Fetching",
            path: "/journey-content/data-sync/fetch",
            subItems: [
              { label: "Fetch Reflections & Health Data from Today", path: "/journey-content/data-sync/fetch/reflections" },
              { label: "Sync User Progress Data", path: "/journey-content/data-sync/fetch/progress" },
              { label: "Import External Health Data", path: "/journey-content/data-sync/fetch/external" },
            ]
          },
          {
            label: "Data Visualization",
            path: "/journey-content/data-sync/charts",
            subItems: [
              { label: "Display Aggregated Stats in Charts", path: "/journey-content/data-sync/charts/aggregated" },
              { label: "Create Custom Dashboard Views", path: "/journey-content/data-sync/charts/custom" },
              { label: "Export Chart Data", path: "/journey-content/data-sync/charts/export" },
            ]
          },
          {
            label: "Data Processing",
            path: "/journey-content/data-sync/processing",
            subItems: [
              { label: "Data Validation & Cleaning", path: "/journey-content/data-sync/processing/validation" },
              { label: "Data Transformation Rules", path: "/journey-content/data-sync/processing/transformation" },
              { label: "Schedule Automated Sync", path: "/journey-content/data-sync/processing/schedule" },
            ]
          },
        ]
      },
    ]
  },
  {
    icons:{
      default: ICONS.sidebar.contentManagement.inactive,
      filled: ICONS.sidebar.contentManagement.active,
    },
    label: "Today Content Management",
    path: ROUTES.dashboard.todayContentManagement.home,
    hasSubmenu: true,
    submenu: [
      {
        label: "Morning Routine",
        path: "/today-content/morning-routine",
        subItems: [
          { label: "Add / Edit / Remove Session", path: "/today-content/morning-routine/sessions" },
          { label: "Upload Media / Assign Theme", path: "/today-content/morning-routine/media" },
          { label: "Reorder or Schedule", path: "/today-content/morning-routine/schedule" },
        ]
      },
      {
        label: "Afternoon Routine",
        path: "/today-content/afternoon-routine",
        subItems: [
          { label: "Add / Edit / Remove Session", path: "/today-content/afternoon-routine/sessions" },
          { label: "Assign Theme & Duration", path: "/today-content/afternoon-routine/themes" },
        ]
      },
      {
        label: "Night Routine",
        path: "/today-content/night-routine",
        subItems: [
          { label: "Add / Edit / Remove Session", path: "/today-content/night-routine/sessions" },
          { label: "Assign Theme & Duration", path: "/today-content/night-routine/themes" },
        ]
      },
      
      {
        label: "Reflection Prompts",
        path: "/today-content/reflection-prompts",
        subItems: [
          { label: "Add / Edit Prompts (Insight, Gratitude, Progress)", path: "/today-content/reflection-prompts/manage" },
          { label: "Manage Tags (Mood, Insights, Gratitude)", path: "/today-content/reflection-prompts/tags" },
        ]
      },
    ]
  },
  {
    icons:{
      default: ICONS.sidebar.announcements.inactive,
      filled: ICONS.sidebar.announcements.active,
    },
    label: "SOS Content Management",
    path: ROUTES.dashboard.sosContentManagement.home,
    hasSubmenu: true,
    submenu: [
      {
        label: "Manage Categories",
        path: "/sos/categories",
        subItems: [
          { label: "Add / Edit / Remove SOS Category", path: "/sos/categories/manage" },
          { label: "Add Audio Options to Categories", path: "/sos/categories/audio" },
        ]
      }
    ]
  },
  // {
  //   icons:{
  //     default: ICONS.sidebar.live.inactive,
  //     filled: ICONS.sidebar.live.active,
  //   },
  //   label: "Live streams",
  //   path: ROUTES.dashboard.live,
  // },
];
