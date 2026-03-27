import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserPreferences {
    theme: string;
    sessionRemindersEnabled: boolean;
    onboardingCompleted: boolean;
    aiFeaturesEnabled: boolean;
    dailyNudgeTime: string;
}
export interface Session {
    id: SessionId;
    startedAt: bigint;
    completionStatus: CompletionStatus;
    endedAt?: bigint;
    durationMinutes: bigint;
    cardId: CardId;
}
export interface Card {
    id: CardId;
    tag: Tag;
    status: Status;
    title: string;
    order: bigint;
    createdAt: bigint;
    lastUpdated: bigint;
    dueDate?: bigint;
    description?: string;
    scheduledBucket: ScheduledBucket;
    snoozedUntil?: bigint;
    priority: Priority;
    estimateMinutes: bigint;
}
export type SessionId = string;
export type CardId = string;
export interface UserProfile {
    name: string;
}
export enum CompletionStatus {
    almost = "almost",
    done = "done",
    abandoned = "abandoned"
}
export enum Priority {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum ScheduledBucket {
    morning = "morning",
    evening = "evening",
    none = "none",
    afternoon = "afternoon"
}
export enum Status {
    pending = "pending",
    done = "done",
    snoozed = "snoozed",
    inProgress = "inProgress"
}
export enum Tag {
    idea = "idea",
    work = "work",
    errand = "errand",
    personal = "personal",
    study = "study"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addSession(session: Session): Promise<SessionId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCard(card: Card): Promise<CardId>;
    deleteAllData(): Promise<boolean>;
    deleteCard(id: CardId): Promise<boolean>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCards(): Promise<Array<Card>>;
    getPreferences(): Promise<UserPreferences | null>;
    getSessions(): Promise<Array<Session>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCard(card: Card): Promise<boolean>;
    updatePreferences(prefs: UserPreferences): Promise<boolean>;
}
