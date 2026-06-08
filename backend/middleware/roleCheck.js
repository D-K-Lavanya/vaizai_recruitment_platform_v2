/**
 * Middleware to restrict access based on user roles
 * @param {Array<string>} allowedRoles - List of roles permitted to access the route
 */
const roleCheck = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // The user object is attached to the request by the auth middleware (from the JWT payload)
      const user = req.user;

      if (!user || !user.id) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: No valid session signature found'
        });
      }

      // Explicitly inspect the decoded role from the token payload
      const tokenRole = user.role ? user.role.toLowerCase() : null;

      if (!tokenRole) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Security context role definition is missing'
        });
      }

      console.log(`[SECURITY_LAYER] Inspecting access for: ${user.email}, Identity Role: ${tokenRole}, Required: [${allowedRoles}]`);
      
      // Strict role isolation check against route constraint mapping
      const hasPermission = allowedRoles.map(r => r.toLowerCase()).includes(tokenRole);

      if (hasPermission) {
        return next();
      }

      console.warn(`[SECURITY_ALERT] Role mismatch detected for ${user.email}. Access denied to role: ${tokenRole}`);
      
      res.status(403).json({
        success: false,
        message: 'Access Denied: Your identity role does not match the required route constraints',
        identityContext: tokenRole
      });
    } catch (error) {
      console.error('[ROLE_ISOLATION_FAILURE]', error);
      res.status(500).json({
        success: false,
        message: 'An internal error occurred during role-based context validation'
      });
    }
  };
};

export default roleCheck;
