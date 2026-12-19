import { firebaseConfigured, getFirebaseAuth } from "./firebase-client.js";

const loginLink = document.querySelector("#login-open");
const profileName = document.querySelector("#profile-name");
const profileRole = document.querySelector("#profile-role");
const profileAvatar = document.querySelector("#profile-avatar");
const adminControls = [
  ...document.querySelectorAll(".admin-open"),
  document.querySelector("#add-material")
].filter(Boolean);
const adminModal = document.querySelector("#admin-modal");
const wantsAdminView = new URLSearchParams(window.location.search).get("view") === "admin";
let activeUser = null;

function showNotice(message) {
  if (typeof window.groundworkToast === "function") {
    window.groundworkToast(message);
  }
}

function setAdminAccess(allowed) {
  window.groundworkAdminAuthorized = allowed;
  adminControls.forEach((control) => { control.hidden = !allowed; });
  if (adminModal) adminModal.hidden = !allowed;
}

function showSignedOutProfile() {
  if (profileAvatar) profileAvatar.textContent = "GW";
  if (profileName) profileName.textContent = "Guest";
  if (profileRole) profileRole.textContent = "Public demo";
}

function showSignedInProfile(user, isAdmin) {
  const displayName = user.displayName || user.email || "Signed in";
  if (profileName) profileName.textContent = displayName;
  if (profileRole) profileRole.textContent = isAdmin ? "Admin" : "User";
  if (profileAvatar) {
    profileAvatar.textContent = (user.displayName || user.email || "GW")
      .split(/\s+|@/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }
}

if (loginLink && firebaseConfigured) {
  let client;
  try {
    client = await getFirebaseAuth();
  } catch (error) {
    console.error("Firebase Authentication could not be initialized.", error);
    showNotice("Firebase sign-in is unavailable. Check the Firebase setup and site configuration.");
  }

  if (client) {
    const { auth, sdk } = client;
    loginLink.addEventListener("click", async (event) => {
      event.preventDefault();
      if (!activeUser) {
        window.location.href = "./login.html";
        return;
      }

      try {
        await sdk.signOut(auth);
      } catch (error) {
        console.error("Firebase sign-out failed.", error);
        showNotice("Could not sign out. Please try again.");
      }
    });

    sdk.onAuthStateChanged(auth, async (user) => {
      activeUser = user;
      if (!user) {
        setAdminAccess(false);
        showSignedOutProfile();
        loginLink.textContent = "Sign in";
        loginLink.href = "./login.html";
        if (wantsAdminView) {
          window.location.replace("./login.html?role=admin");
        }
        return;
      }

      let isAdmin = false;
      try {
        const token = await sdk.getIdTokenResult(user, true);
        isAdmin = token.claims.admin === true;
      } catch (error) {
        console.error("Firebase custom claims could not be verified.", error);
        showNotice("Your account is signed in, but admin access could not be verified.");
      }

      setAdminAccess(isAdmin);
      showSignedInProfile(user, isAdmin);
      loginLink.textContent = "Sign out";
      loginLink.href = "#sign-out";

      if (wantsAdminView) {
        if (isAdmin && adminModal) {
          adminModal.classList.add("open");
        } else {
          showNotice("Admin access requires the trusted Firebase admin claim.");
          window.history.replaceState(null, "", window.location.pathname);
        }
      }
    });
  }
} else if (wantsAdminView) {
  window.location.replace("./login.html?role=admin");
}
