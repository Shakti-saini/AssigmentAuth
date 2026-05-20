const jwt = require("jsonwebtoken");
const passport = require("passport");

// In-memory premium users store (use DB in production)
const premiumUsers = new Set();

class AuthController {
  static generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        isPremium: premiumUsers.has(user.id),
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
  }

  static googleAuth(req, res, next) {
    passport.authenticate("google", {
      scope: ["profile", "email"],
    })(req, res, next);
  }

  static googleCallback(req, res, next) {
    passport.authenticate("google", { session: false }, (err, user) => {
      if (err || !user) {
        return res.redirect(
          `${process.env.CLIENT_URL}/auth/error?message=Authentication failed`
        );
      }

      const token = AuthController.generateToken(user);
      res.redirect(
        `${process.env.CLIENT_URL}/auth/success?token=${token}`
      );
    })(req, res, next);
  }

  static async getMe(req, res) {
    try {
      res.json({ user: req.user });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static upgradeToPremium(userId) {
    premiumUsers.add(userId);
  }

  static isPremium(userId) {
    return premiumUsers.has(userId);
  }
}

module.exports = AuthController;
