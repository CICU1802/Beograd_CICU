export type ThemeMode = "light" | "dark";

export type NavItem = {
    id: string;
    label: string;
    icon: string;
};

export type Message = {
    id: string;
    role: "user" | "assistant";
    text: string;
    createdAt: Date;
};
