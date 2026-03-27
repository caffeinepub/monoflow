import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type CardId = Text;
  type SessionId = Text;

  let cards = Map.empty<Text, Card>();
  let sessions = Map.empty<Text, Session>();
  var nextCardId = 0;
  var nextSessionId = 0;
  let userPreferences = Map.empty<Principal, UserPreferences>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  module Card {
    public func compare(card1 : Card, card2 : Card) : Order.Order {
      if (card1.id == card2.id) {
        #equal;
      } else {
        switch (card1.status, card2.status) {
          case (#pending, #inProgress) { #less };
          case (#inProgress, #pending) { #greater };
          case (#pending, #done) { #less };
          case (#done, #pending) { #greater };
          case (#inProgress, #done) { #less };
          case (#done, #inProgress) { #greater };
          case (_) {
            switch (card1.priority, card2.priority) {
              case (#high, #medium) { #less };
              case (#medium, #high) { #greater };
              case (#high, #low) { #less };
              case (#low, #high) { #greater };
              case (#medium, #low) { #less };
              case (#low, #medium) { #greater };
              case (_) {
                if (card1.dueDate == null and card2.dueDate != null) {
                  return #greater;
                } else if (card1.dueDate != null and card2.dueDate == null) {
                  return #less;
                } else if (card1.dueDate != null and card2.dueDate != null) {
                  switch (card1.dueDate, card2.dueDate) {
                    case (?d1, ?d2) {
                      if (d1 == d2) {
                        return Nat.compare(card1.order, card2.order);
                      } else {
                        return Int.compare(d1, d2);
                      };
                    };
                    case (_) { #equal };
                  };
                } else {
                  Nat.compare(card1.order, card2.order);
                };
              };
            };
          };
        };
      };
    };
  };

  type Card = {
    id : CardId;
    title : Text;
    description : ?Text;
    tag : Tag;
    estimateMinutes : Nat;
    createdAt : Int;
    dueDate : ?Int;
    priority : Priority;
    status : Status;
    scheduledBucket : ScheduledBucket;
    snoozedUntil : ?Int;
    order : Nat;
    lastUpdated : Int;
  };

  type Session = {
    id : SessionId;
    cardId : CardId;
    startedAt : Int;
    endedAt : ?Int;
    durationMinutes : Nat;
    completionStatus : CompletionStatus;
  };

  type UserPreferences = {
    theme : Text;
    dailyNudgeTime : Text;
    sessionRemindersEnabled : Bool;
    aiFeaturesEnabled : Bool;
    onboardingCompleted : Bool;
  };

  type Tag = {
    #study;
    #work;
    #personal;
    #errand;
    #idea;
  };

  type Priority = {
    #low;
    #medium;
    #high;
  };

  type Status = {
    #pending;
    #inProgress;
    #done;
    #snoozed;
  };

  type ScheduledBucket = {
    #morning;
    #afternoon;
    #evening;
    #none;
  };

  type CompletionStatus = {
    #done;
    #almost;
    #abandoned;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCards() : async [Card] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access cards");
    };
    cards.values().toArray().sort();
  };

  public query ({ caller }) func getSessions() : async [Session] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access sessions");
    };
    sessions.values().toArray();
  };

  public query ({ caller }) func getPreferences() : async ?UserPreferences {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access preferences");
    };
    userPreferences.get(caller);
  };

  public shared ({ caller }) func createCard(card : Card) : async CardId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create cards");
    };
    let id = nextCardId.toText();
    nextCardId += 1;
    let now = Time.now();
    let newCard = {
      card with
      id;
      createdAt = now;
      lastUpdated = now;
    };
    cards.add(id, newCard);
    id;
  };

  public shared ({ caller }) func updateCard(card : Card) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update cards");
    };
    if (not cards.containsKey(card.id)) { return false };
    let updatedCard = {
      card with
      lastUpdated = Time.now();
    };
    cards.add(card.id, updatedCard);
    true;
  };

  public shared ({ caller }) func deleteCard(id : CardId) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete cards");
    };
    let existed = cards.containsKey(id);
    cards.remove(id);
    existed;
  };

  public shared ({ caller }) func addSession(session : Session) : async SessionId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add sessions");
    };
    let id = nextSessionId.toText();
    nextSessionId += 1;
    sessions.add(id, { session with id });
    id;
  };

  public shared ({ caller }) func updatePreferences(prefs : UserPreferences) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update preferences");
    };
    userPreferences.add(caller, prefs);
    true;
  };

  public shared ({ caller }) func deleteAllData() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete their data");
    };
    cards.clear();
    sessions.clear();
    userPreferences.remove(caller);
    true;
  };
};
