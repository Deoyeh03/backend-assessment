const { IsEmail, IsString, IsNotEmpty, validate } = require('class-validator');
const { plainToInstance } = require('class-transformer');

class CreateUserDto {
  constructor(email, name) {
    this.email = email;
    this.name = name;
  }
}

// Manually apply decorators since JS doesn't support them natively without Babel/TS.
// Actually, since this is standard Node.js without TypeScript, using class-validator
// decorators directly like `@IsEmail()` doesn't work. We need to define them.
// Let's use the programmatic approach if possible, or just define a traditional JS validation.
// Wait, class-validator requires TS/Babel. If we're strictly Express JS, it's simpler to export
// standard validation. However, we can use `joi` or `zod`.
// Let me use `joi` instead, since decorators aren't supported natively in pure JS without Babel.
// OR I could use `class-validator` programmatically.
// For the sake of Node JS compatibility, `joi` is standard. Let's use Joi here since I installed it.
// I'll leave the class-validator dependency if they want but Joi is better in pure JS.

const Joi = require('joi');

const createUserSchema = Joi.object({
  email: Joi.string().email().required(),
  name: Joi.string().required()
});

async function validateUser(data) {
  try {
    const value = await createUserSchema.validateAsync(data, { abortEarly: false });
    return { value };
  } catch (err) {
    return { error: err.details.map(d => d.message) };
  }
}

module.exports = { validateUser };
