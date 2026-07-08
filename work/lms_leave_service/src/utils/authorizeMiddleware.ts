const { getMongoDb } = require("../mongoConnection");

const authorizeAdminOrHR = async (req: any, res: any, next: any) => {
  try {
    const db = await getMongoDb();

    const role = await db.collection("roles").findOne({
      emp_id: req.user.id,
    });
    console.log("req.user.id = ", req.user.id);
    console.log("role = ", role);

    if (!role) {
      return res.status(403).json({
        message: "Role not found",
      });
    }

    if (role.name !== "Admin" && role.name !== "HR") {
      return res.status(403).json({
        message: "Only Admin and HR has access!",
      });
    }

    next();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return res.status(500).json({
      message,
    });
  }
};

export default authorizeAdminOrHR;
