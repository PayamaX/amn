import { keycloakClient, refreshAccessToken } from "../auth";
import { kcConfig } from "../config";

type KeycloakUser = { username?: string; firstName?: string; lastName?: string };

const names = new Map<string, Promise<string | null>>();

const fetchUserName = async (id: string): Promise<string | null> => {
	await refreshAccessToken();
	const response = await fetch(`${kcConfig.url}/admin/realms/${encodeURIComponent(kcConfig.realm)}/users/${encodeURIComponent(id)}`, {
		headers: { Authorization: `Bearer ${keycloakClient.token}` },
	});
	if (response.status === 404) {
		return null;
	}
	if (!response.ok) {
		throw new Error(`Could not load the user: ${response.status}`);
	}
	const user = (await response.json()) as KeycloakUser;
	const fullName = [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(" ");
	return fullName || user.username || null;
};

/**
 * Full name of a Keycloak user, or the username when there is none. Null when the user no longer exists.
 * Each user is requested once until the page reloads. A failed request is tried again on the next call.
 */
export const loadUserName = (id: string): Promise<string | null> => {
	const known = names.get(id);
	if (known) {
		return known;
	}
	const name = fetchUserName(id);
	names.set(id, name);
	name.catch(() => names.delete(id));
	return name;
};
