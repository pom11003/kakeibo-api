// app.tsから起動だけ分離

import { app } from "./app";

const port = 4000;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
