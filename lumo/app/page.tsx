import Messenger from './Messenger'
import {chatGPTSignInPath,chatGPTSignOutPath} from './chatgpt-auth'
export default function Page(){return <Messenger login={chatGPTSignInPath('/')} logout={chatGPTSignOutPath('/')}/>}
