const path = require( "path" )

class FileManager {
  stack = {}
  write( fname, data ) {
    this.stack[ path.join( "/", fname ) ] = data
    return this
  }
  read( fname ) {
    return this.stack[ path.join( "/", fname ) ]
  }
  toString() {
    return JSON.stringify( this.stack )
  }
}

class CommandManager {
  stack = []
  comment( comment ) {
    return this.add( comment.split( "\n" ).map(c => "# " + c ) )
  }
  add( ...command ) {
    this.stack.push( command.join( " " ) )
    return this
  }
  toString() {
    return this.stack.join( "\n" )
  }
}

var McAst = {}
McAst.type = {
  MODULE( data, runtime ) {
    data.label = "main"
    this.code( data, runtime )
  },
  code( data, runtime ) {
    var label = runtime.module + "_" + (data.label || "f" + runtime.uid++)
    if( runtime.command )
      runtime.command.add( "function", label )
    var command = new CommandManager
    for( let cmd of data.body )
      this[cmd.type]( cmd, {...runtime, command} )
    runtime.files.write(label + ".mcfuntion", command.toString())
  },
  comment( data, runtime ) {
    runtime.command.comment( data.content )
  },
  command( data, runtime ) {
    runtime.command.add( data.content )
  }
}
McAst.compile = function( data ) {
  var files = new FileManager
  var module = data.module
  var runtime = {files, module, uid: 0}
  McAst.type[data.type]( data, runtime )
  return files.toString()
}

console.log(McAst.compile(require("./test/vanilla/say.json")))