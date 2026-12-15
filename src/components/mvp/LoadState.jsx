import React from "react";

export default function LoadState({ what, failed, retry }) {
  return (
    <p role="status" className="px-5 md:px-10 pb-16 text-xl">
      {failed ? (
        <>
          The {what} didn&rsquo;t load.{" "}
          <button type="button" onClick={() => retry()} className="font-bold underline decoration-2 underline-offset-4">
            Try again
          </button>
        </>
      ) : (
        `Loading ${what}…`
      )}
    </p>
  );
}
