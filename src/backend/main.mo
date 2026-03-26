import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Nat8 "mo:core/Nat8";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  include MixinStorage();

  // User Roles
  type MaterialType = {
    #notes;
    #documents;
    #questionPapers;
    #assignments;
  };

  module MaterialType {
    public func toText(materialType : MaterialType) : Text {
      switch (materialType) {
        case (#notes) { "notes" };
        case (#documents) { "documents" };
        case (#questionPapers) { "question_papers" };
        case (#assignments) { "assignments" };
      };
    };

    public func equal(mt1 : MaterialType, mt2 : MaterialType) : Bool {
      mt1 == mt2;
    };

    public func compare(mt1 : MaterialType, mt2 : MaterialType) : Order.Order {
      Text.compare(toText(mt1), toText(mt2));
    };

    public func fromText(text : Text) : ?MaterialType {
      switch (text) {
        case ("notes") { ?#notes };
        case ("documents") { ?#documents };
        case ("question_papers") { ?#questionPapers };
        case ("assignments") { ?#assignments };
        case (_) { null };
      };
    };
  };

  // User Profile
  type Year = Nat8;
  type Semester = Nat8;
  type SubjectId = Text;
  type BlobId = Text;

  type UserProfile = {
    fullName : Text;
    year : Year;
    semester : Semester;
    isAdmin : Bool;
  };

  module UserProfile {
    public func compare(p1 : UserProfile, p2 : UserProfile) : Order.Order {
      Text.compare(p1.fullName, p2.fullName);
    };
  };

  type Subject = {
    id : SubjectId;
    name : Text;
    year : Year;
    semester : Semester;
    iconName : Text;
  };

  module Subject {
    public func compareByName(s1 : Subject, s2 : Subject) : Order.Order {
      Text.compare(s1.name, s2.name);
    };

    public func compare(s1 : Subject, s2 : Subject) : Order.Order {
      if (s1.year < s2.year) { return #less };
      if (s1.year > s2.year) { return #greater };
      if (s1.semester < s2.semester) { return #less };
      if (s1.semester > s2.semester) { return #greater };
      Text.compare(s1.name, s2.name);
    };
  };

  type Material = {
    id : Text;
    title : Text;
    description : Text;
    subjectId : SubjectId;
    materialType : MaterialType;
    year : Year;
    semester : Semester;
    blobId : BlobId;
    uploadDate : Time.Time;
  };

  module Material {
    public func compareByTitle(m1 : Material, m2 : Material) : Order.Order {
      Text.compare(m1.title, m2.title);
    };
  };

  // Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let subjects = Map.empty<SubjectId, Subject>();
  let materials = Map.empty<Text, Material>();

  // Authorization module
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Functions
  public shared ({ caller }) func saveUserProfile(name : Text, year : Nat, semester : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let profile : UserProfile = {
      fullName = name;
      year = Nat8.fromNat(year);
      semester = Nat8.fromNat(semester);
      isAdmin = false;
    };
    userProfiles.add(caller, profile);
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

  public query ({ caller }) func getAllUserProfiles() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all profiles");
    };
    userProfiles.values().toArray().sort();
  };

  public shared ({ caller }) func addSubject(name : Text, year : Nat, semester : Nat, iconName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add subjects");
    };
    let id = name # "." # year.toText() # ".sem" # semester.toText();
    let subject : Subject = {
      id;
      name;
      year = Nat8.fromNat(year);
      semester = Nat8.fromNat(semester);
      iconName;
    };
    subjects.add(id, subject);
  };

  // Subject Functions
  public shared ({ caller }) func deleteSubject(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete subjects");
    };
    subjects.remove(id);
  };

  public query ({ caller }) func getSubjects(year : Nat, semester : Nat) : async [Subject] {
    let yearNat8 = Nat8.fromNat(year);
    let semesterNat8 = Nat8.fromNat(semester);
    subjects.values().toArray().filter(
      func(subject) { subject.year == yearNat8 and subject.semester == semesterNat8 }
    ).sort();
  };

  public query ({ caller }) func getAllSubjects() : async [Subject] {
    subjects.values().toArray().sort();
  };

  // find subject by id
  public query ({ caller }) func getSubjectById(id : Text) : async ?Subject {
    subjects.get(id);
  };

  public shared ({ caller }) func addMaterial(title : Text, description : Text, subjectId : Text, materialType : Text, year : Nat, semester : Nat, blobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add materials");
    };
    let materialTypeValue = switch (MaterialType.fromText(materialType)) {
      case (null) { Runtime.trap("Invalid material type") };
      case (?mt) { mt };
    };
    let material : Material = {
      id = title # "." # Time.now().toText();
      title;
      description;
      subjectId;
      materialType = materialTypeValue;
      year = Nat8.fromNat(year);
      semester = Nat8.fromNat(semester);
      blobId;
      uploadDate = Time.now();
    };
    materials.add(material.id, material);
  };

  public shared ({ caller }) func deleteMaterial(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete materials");
    };
    materials.remove(id);
  };

  // Material Functions
  public query ({ caller }) func getMaterials(subjectId : Text, materialType : ?Text) : async [Material] {
    let filteredMaterials = materials.values().toArray().filter(
      func(material) {
        material.subjectId == subjectId;
      }
    );
    switch (materialType) {
      case (null) { filteredMaterials.sort(Material.compareByTitle) };
      case (?mt) {
        let mtValue = switch (MaterialType.fromText(mt)) {
          case (null) { return [] };
          case (?mt) { mt };
        };
        filteredMaterials.filter(
          func(material) {
            material.materialType == mtValue;
          }
        ).sort(Material.compareByTitle);
      };
    };
  };

  public query ({ caller }) func getMaterialById(id : Text) : async ?Material {
    materials.get(id);
  };

  public query ({ caller }) func getAllMaterialsForSubject(subjectId : Text) : async [Material] {
    materials.values().toArray().filter(
      func(material) {
        material.subjectId == subjectId;
      }
    ).sort(Material.compareByTitle);
  };

  public query ({ caller }) func getAllMaterials() : async [Material] {
    materials.values().toArray().sort(Material.compareByTitle);
  };

  // getMaterialTypeName
  public query ({ caller }) func getMaterialTypeName(materialType : MaterialType) : async Text {
    MaterialType.toText(materialType);
  };

  public query ({ caller }) func searchMaterialsByTitleOrDescription(searchQuery : Text) : async [Material] {
    let lowercaseQuery = searchQuery.toLower();
    materials.values().toArray().filter(
      func(material) {
        material.title.toLower().contains(#text(lowercaseQuery)) or material.description.toLower().contains(#text(lowercaseQuery));
      }
    ).sort(Material.compareByTitle);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };
};
