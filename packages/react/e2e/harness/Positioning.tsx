import { Mention } from "@danielivanov/mention";
import { useRef, useState } from "react";
import { type User, users } from "./users.ts";

export function Positioning({
  inline,
  dynamic,
  initialMatchWidth,
}: {
  inline: boolean;
  dynamic: boolean;
  initialMatchWidth: boolean;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [matchWidth, setMatchWidth] = useState(initialMatchWidth);
  const [anchorVersion, setAnchorVersion] = useState(0);
  return (
    <main style={{ padding: 16 }}>
      {dynamic && (
        <>
          <button
            type="button"
            onClick={() => setAnchorVersion((value) => value + 1)}
          >
            Replace anchor
          </button>
          {anchorVersion < 2 && (
            <div
              key={anchorVersion}
              ref={anchorRef}
              data-testid="dynamic-anchor"
              style={{
                position: "absolute",
                left: anchorVersion === 0 ? 80 : 120,
                top: anchorVersion === 0 ? 320 : 280,
                width: 360,
                height: 20,
              }}
            />
          )}
        </>
      )}
      <button
        type="button"
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => setMatchWidth((value) => !value)}
      >
        Toggle matching width
      </button>
      <div
        ref={dynamic ? undefined : anchorRef}
        data-testid="composer"
        style={{
          position: "relative",
          margin: "360px auto 0",
          width: "100%",
          maxWidth: 640,
          padding: 16,
          boxSizing: "border-box",
          border: "1px solid black",
        }}
      >
        <Mention.Root<User>
          items={users}
          getKey={(user) => user.id}
          getLabel={(user) => user.username}
          getInsertText={(user) => `@${user.username}`}
        >
          <Mention.Input
            aria-label="Message"
            rows={3}
            style={{ width: "100%", boxSizing: "border-box" }}
          />
          <Mention.Popover
            anchorRef={anchorRef}
            placement="top-start"
            matchAnchorWidth={dynamic ? false : matchWidth}
            style={{ width: 180, minWidth: 256 }}
            {...(inline ? { container: null } : {})}
          >
            <Mention.List<User>>
              {(user) => (
                <Mention.Item value={user}>@{user.username}</Mention.Item>
              )}
            </Mention.List>
          </Mention.Popover>
        </Mention.Root>
      </div>
    </main>
  );
}
