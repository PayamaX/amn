import { Box, Skeleton } from "@mui/material";
import { useLoad } from "./loading";
import { loadUserName } from "./userNames";

/** Name of a Keycloak user. Shows the ID when the name is not available. */
export const UserName = ({ id }: { id: string }) => {
	const { data, failed } = useLoad(id, () => loadUserName(id));
	if (data === undefined && !failed) {
		return <Skeleton width={96} />;
	}
	return (
		<Box component="span" dir="auto" title={id} sx={{ display: "block", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
			{data ?? id}
		</Box>
	);
};
