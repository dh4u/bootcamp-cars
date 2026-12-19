const Car = require('../models/car.model.js')
const { randomUUID } = require('crypto')

exports.create = async function(req, res, next) {
    try {
        await new Car({ make: 'Land Rover', model: 'Range Rover', year: new Date().getFullYear(), VIN: randomUUID() }).save()
        res.send('The car has been added to the inventory')
    } catch (err) { next(err) }
}
exports.findAll = async function(req, res, next) {
    try { res.send(await Car.find({})) } catch (err) { next(err) }
}
exports.updateByVIN = async function(req, res, next) {
    try {
        await Car.findOneAndUpdate({ VIN: 'A123' }, { VIN: 'Hyperion', updateDate: Date.now() }, { new: true })
        res.send('Updated')
    } catch (err) { next(err) }
}
exports.deleteCarsByVIN = async function(req, res, next) {
    try { await Car.findOneAndDelete({ VIN: 'A123' }); res.send('Cars removed') } catch (err) { next(err) }
}
