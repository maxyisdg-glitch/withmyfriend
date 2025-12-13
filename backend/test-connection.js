// Script de test de connexion MongoDB Atlas
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const uri = process.env.MONGODB_URI;

console.log('🔍 Test de connexion à MongoDB Atlas...\n');
console.log('📋 URI (masqué) :', uri.replace(/:[^:@]+@/, ':****@'));

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function testConnection() {
  try {
    console.log('\n⏳ Connexion en cours...');
    await client.connect();
    
    console.log('✅ Connexion réussie à MongoDB Atlas!');
    
    // Test ping
    await client.db("admin").command({ ping: 1 });
    console.log('✅ Ping réussi!');
    
    // Liste des bases de données
    const dbs = await client.db().admin().listDatabases();
    console.log('\n📚 Bases de données disponibles:');
    dbs.databases.forEach(db => console.log(`   - ${db.name}`));
    
    console.log('\n🎉 Tout fonctionne parfaitement!');
    
  } catch (error) {
    console.error('\n❌ Erreur de connexion:', error.message);
    console.error('\n🔍 Code d\'erreur:', error.code);
    
    if (error.message.includes('bad auth')) {
      console.error('\n⚠️  Problème d\'authentification détecté!');
      console.error('\n📝 Solutions possibles:');
      console.error('   1. Vérifiez le mot de passe dans MongoDB Atlas');
      console.error('   2. Vérifiez que l\'utilisateur existe dans "Database Access"');
      console.error('   3. Vérifiez les permissions de l\'utilisateur (doit avoir readWrite)');
      console.error('   4. Si le mot de passe contient des caractères spéciaux, utilisez l\'encodage URL');
      console.error('   5. Essayez de régénérer le mot de passe dans Atlas');
    }
    
    if (error.message.includes('IP')) {
      console.error('\n⚠️  Problème d\'adresse IP!');
      console.error('\n📝 Solution:');
      console.error('   Ajoutez 0.0.0.0/0 dans "Network Access" de MongoDB Atlas');
    }
  } finally {
    await client.close();
    console.log('\n🔌 Connexion fermée.');
  }
}

testConnection();
