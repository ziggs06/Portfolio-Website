import express from 'express'; // web framework
import { getEmailAddrs, getEmailAddr, newEmailAddr } from './db.js'; // DB helpers
import path from 'path';
import emailjs, { EmailJSResponseStatus } from '@emailjs/nodejs';

const app = express();

// parse incoming JSON bodies into req.body
app.use(express.json());

//Serve static files from 'public; directory
app.use(express.static('public'));

/*
  Global error visibility:
  - uncaughtException: synchronous exceptions that weren't caught
  - unhandledRejection: rejected promises without a catch
  These log the problem so the process doesn't fail silently.
*/
process.on('uncaughtException', (err) => {
  console.error('uncaughtException:', err && err.stack ? err.stack : err);
});
process.on('unhandledRejection', (reason) => {
  console.error('unhandledRejection:', reason);
});

app.get('/', async (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/*
  GET /emails
  - returns all email records from the DB
  - errors forwarded to Express error middleware via next(err)
*/
app.get('/emails', async (req, res, next) => {
  try{
    const emails = await getEmailAddrs();
    res.send(emails);
  } catch (err) {
    next(err);
  }
})

/*
  GET /emails/:id
  - returns a single email record by id (from req.params)
*/
app.get('/emails/:id', async (req, res, next) => {
  try{
    const id = req.params.id;
    const email = await getEmailAddr(id);
    res.send(email);
  } catch (err) {
    next(err);
  }
})

/*
  POST /emails
  - expects JSON body like { "email": "user@example.com" }
  - creates a new record and returns it with 201 status
  - currently destructures email directly; if req.body is undefined this will throw.
    (Consider validating req.body or adding express.urlencoded() if clients send form data)
*/
app.post('/emails', async (req, res, next) => {
  try{
    const { email } = req.body;
    const emailAddr = await newEmailAddr(email);

    try{
      await emailjs.send(
        'service_niv8ew4',
        'template_7v3ucqs',
        {
          time: new Date().toLocaleDateString(),
          message: 'Testing ...',
          email: emailAddr
        },
        {
          publicKey: 'j1UzanVXB_NwWly8-',
          privateKey: process.env.EMAILJS_API_PRIVATE_KEY
        },
      );
      console.log('EmailJS: SUCCESS!');
    } catch (emailErr) {
      if (emailErr instanceof EmailJSResponseStatus) {
        console.error('EMAILJS FAILED ...', emailErr);
        return;
      }
      console.log('Error', emailErr);
    }

    return res.status(201).send(emailAddr);

  }catch(err){
    next(err);
  }
})

/*
  Generic error handler
  - catches errors forwarded via next(err)
  - currently returns a minimal 500 response; expand for better diagnostics in dev
*/
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).send('something broke!');
})

/*
  Start server
  - uses PORT env if set, otherwise 8080
  - logs a simple startup message
*/
const port = Number(process.env.PORT ?? 8080);

const server = app.listen(port, () => {
  console.log(`Server is running at ${port}`);
})

/*
  Listen for server-level errors (EADDRINUSE etc.)
  - currently logs errors; consider handling EADDRINUSE explicitly and exiting with a helpful message
*/
server.on('error', (err) => {
  console.error(err.stack)
  console.log('express server error', err)
})

