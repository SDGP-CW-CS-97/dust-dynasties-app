import { createContext, useContext, useEffect, useState } from "react";

// Talks to the save system in main.js through preload.js.
// In a normal browser (no Electron) it falls back to the browser's storage, only for testing.
const accounts = window.game?.account ?? browserAccounts();

const AccountContext = createContext(null);

// Wrap the app in this so every screen knows who is logged in
export function AccountProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Stay logged in: ask who was logged in last time the game was open
    useEffect(() => {
        accounts.current().then((current) => {
            setUser(current);
            setLoading(false);
        });
    }, []);

    // Each of these returns an error message, or nothing if it worked
    async function register(details) {
        const result = await accounts.register(details);
        if (result.user) setUser(result.user);
        return result.error;
    }

    async function login(details) {
        const result = await accounts.login(details);
        if (result.user) setUser(result.user);
        return result.error;
    }

    async function logout() {
        await accounts.logout();
        setUser(null);
    }

    // Save grade, kingdom or chapter progress, e.g. update({ grade: 7 })
    async function update(changes) {
        const updated = await accounts.update(changes);
        if (updated) setUser(updated);
    }

    return (
        <AccountContext.Provider value={{ user, loading, register, login, logout, update }}>
            {children}
        </AccountContext.Provider>
    );
}

// Use this in any page: const { user, login } = useAccount();
export function useAccount() {
    return useContext(AccountContext);
}

// Testing only: the same thing saved in the browser, no password scrambling
function browserAccounts() {
    const load = () => JSON.parse(localStorage.getItem("dd-save") || '{"users":{},"current":null}');
    const store = (save) => localStorage.setItem("dd-save", JSON.stringify(save));
    const strip = (user) => (user ? { ...user, password: undefined } : null);

    return {
        async register({ name, id, password }) {
            const save = load();
            const key = String(id).trim().toLowerCase();
            if (!name || !key || !password) return { error: "Please fill in every box." };
            if (password.length < 6) return { error: "Your realm key needs at least 6 characters." };
            if (save.users[key]) return { error: "A Dynast with that email or phone already exists." };
            save.users[key] = { name: name.trim(), id: key, password, grade: null, kingdom: null, progress: {} };
            save.current = key;
            store(save);
            return { user: strip(save.users[key]) };
        },
        async login({ id, password }) {
            const save = load();
            const key = String(id).trim().toLowerCase();
            const user = save.users[key];
            if (!user || user.password !== password) return { error: "Wrong email, phone or password." };
            save.current = key;
            store(save);
            return { user: strip(user) };
        },
        async current() {
            const save = load();
            return strip(save.users[save.current]);
        },
        async logout() {
            const save = load();
            save.current = null;
            store(save);
        },
        async update(changes) {
            const save = load();
            const user = save.users[save.current];
            if (!user) return null;
            if (changes.grade !== undefined) user.grade = changes.grade;
            if (changes.kingdom !== undefined) user.kingdom = changes.kingdom;
            if (changes.progress) user.progress = { ...user.progress, ...changes.progress };
            store(save);
            return strip(user);
        },
    };
}
