
import PocketBase from "pocketbase";

const pb = new PocketBase(
  process.env.NEXT_PUBLIC_POCKETBASE_URL ||
    "http://127.0.0.1:8090"
);

// Disable automatic request cancellation
// for this learning project.
pb.autoCancellation(false);

export default pb;
