const nodemailer = require("nodemailer")

const sendMail = async ({ to, subject, message }) => new Promise((resolve, reject) => {
    const mailer = nodemailer.createTransporter({
        auth: {
            user: "config.EMAIL",
            pass: "config.EMAIL_PASS"
        },
        service: "gmail"
    })
    try {
        mailer.sendMail({ to, subject, message })
        console.log('email sent successfully')
    } catch (error) {
        console.log('unable to send mail', error);

        reject(error)
    }

})
module.exports = sendMail