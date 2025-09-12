import React from 'react';
import { serverPath, colorMappings, getUserImage } from '../../utils';
import {
  Icon,
  Popup,
  Button,
  Dropdown,
  Image,
  SemanticSIZES,
} from 'semantic-ui-react';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { LoginModal } from '../Modal/LoginModal';
import { SubscribeButton } from '../SubscribeButton/SubscribeButton';
import { ProfileModal } from '../Modal/ProfileModal';
import Announce from '../Announce/Announce';
import { InviteButton } from '../InviteButton/InviteButton';
import appStyles from '../App/App.module.css';
import { MetadataContext } from '../../MetadataContext';
import config from '../../config';

export async function createRoom(
  user: firebase.User | undefined,
  openNewTab: boolean | undefined,
  video: string = '',
) {
  const uid = user?.uid;
  const token = await user?.getIdToken();
  const response = await window.fetch(serverPath + '/createRoom', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      uid,
      token,
      video,
    }),
  });
  const data = await response.json();
  const { name } = data;
  if (openNewTab) {
    window.open('/watch' + name);
  } else {
    window.location.assign('/watch' + name);
  }
}

export class NewRoomButton extends React.Component<{
  size?: SemanticSIZES;
  openNewTab?: boolean;
}> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  createRoom = async () => {
    await createRoom(this.context.user, this.props.openNewTab);
  };
  render() {
    return (
      <Popup
        content="Arkadaşlarınızla paylaşabileceğiniz rastgele URL ile yeni bir oda oluşturun"
        trigger={
          <Button
            color="blue"
            size={this.props.size}
            icon
            labelPosition="left"
            onClick={this.createRoom}
            className={this.props.size ? '' : 'toolButton'}
            fluid
          >
            <Icon name="certificate" />
            Yeni Oda
          </Button>
        }
      />
    );
  }
}

type SignInButtonProps = {
  fluid?: boolean;
};

export class SignInButton extends React.Component<SignInButtonProps> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  public state = { isLoginOpen: false, isProfileOpen: false, userImage: null };

  async componentDidUpdate(prevProps: SignInButtonProps) {
    if (this.context.user && !this.state.userImage) {
      this.setState({ userImage: await getUserImage(this.context.user) });
    }
  }

  facebookSignIn = async () => {
    const provider = new firebase.auth.FacebookAuthProvider();
    await firebase.auth().signInWithPopup(provider);
  };

  googleSignIn = async () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    await firebase.auth().signInWithPopup(provider);
  };

  signOut = () => {
    firebase.auth().signOut();
    window.location.reload();
    this.setState({ userImage: null });
  };

  render() {
    if (this.context.user) {
      return (
        <div
          style={{
            margin: '4px',
            minWidth: '40px',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Image
            avatar
            src={this.state.userImage}
            onClick={() => this.setState({ isProfileOpen: true })}
          />
          {this.state.isProfileOpen && this.context.user && (
            <ProfileModal
              userImage={this.state.userImage}
              close={() => this.setState({ isProfileOpen: false })}
            />
          )}
        </div>
      );
    }
    const enabledOptions = config.VITE_FIREBASE_SIGNIN_METHODS.split(',');
    const components: Record<string, JSX.Element> = {
      facebook: (
        <Dropdown.Item onClick={this.facebookSignIn}>
          <Icon name="facebook" />
          Facebook
        </Dropdown.Item>
      ),
      google: (
        <Dropdown.Item onClick={this.googleSignIn}>
          <Icon name="google" />
          Google
        </Dropdown.Item>
      ),
      email: (
        <Dropdown.Item onClick={() => this.setState({ isLoginOpen: true })}>
          <Icon name="mail" />
          Email
        </Dropdown.Item>
      ),
    };
    return (
      <React.Fragment>
        {this.state.isLoginOpen && (
          <LoginModal
            closeModal={() => this.setState({ isLoginOpen: false })}
          />
        )}
        <Popup
          basic
          content="Sign in for additional features"
          trigger={
            <Dropdown
              style={{ height: '36px' }}
              icon="sign in"
              labeled
              className="icon"
              button
              text="Sign in"
              fluid={this.props.fluid}
            >
              <Dropdown.Menu>
                {enabledOptions.map((opt) => {
                  return (
                    <React.Fragment key={opt}>{components[opt]}</React.Fragment>
                  );
                })}
              </Dropdown.Menu>
            </Dropdown>
          }
        />
      </React.Fragment>
    );
  }
}

export class ListRoomsButton extends React.Component<{}> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  public state = { rooms: [] as PersistentRoom[] };

  componentDidMount() {
    this.refreshRooms();
  }

  refreshRooms = async () => {
    if (this.context.user) {
      const token = await this.context.user.getIdToken();
      const response = await fetch(
        serverPath + `/listRooms?uid=${this.context.user?.uid}&token=${token}`,
      );
      this.setState({ rooms: await response.json() });
    }
  };

  deleteRoom = async (roomId: string) => {
    if (this.context.user) {
      const token = await this.context.user.getIdToken();
      await fetch(
        serverPath +
          `/deleteRoom?uid=${this.context.user?.uid}&token=${token}&roomId=${roomId}`,
        { method: 'DELETE' },
      );
      this.setState({
        rooms: this.state.rooms.filter((room) => room.roomId !== roomId),
      });
      this.refreshRooms();
    }
  };

  render() {
    return (
      <Dropdown
        style={{ height: '36px' }}
        icon="group"
        labeled
        className="icon"
        button
        text="My Rooms"
        onClick={this.refreshRooms}
        scrolling
        pointing="top right"
        fluid
      >
        <Dropdown.Menu>
          {this.state.rooms.length === 0 && (
            <Dropdown.Item disabled>You have no permanent rooms.</Dropdown.Item>
          )}
          {this.state.rooms.map((room: any) => {
            return (
              <Dropdown.Item
                key={room.roomId}
                link="true"
                href={
                  room.vanity ? '/r/' + room.vanity : '/watch' + room.roomId
                }
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {room.vanity ? `/r/${room.vanity}` : room.roomId}
                  <div style={{ marginLeft: 'auto', paddingLeft: '20px' }}>
                    <Button
                      icon
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        e.nativeEvent.stopImmediatePropagation();
                        e.preventDefault();
                        this.deleteRoom(room.roomId);
                      }}
                      color="red"
                      size="mini"
                    >
                      <Icon name="trash" />
                    </Button>
                  </div>
                </div>
              </Dropdown.Item>
            );
          })}
        </Dropdown.Menu>
      </Dropdown>
    );
  }
}

export class TopBar extends React.Component<{
  hideNewRoom?: boolean;
  hideSignin?: boolean;
  hideMyRooms?: boolean;
  roomTitle?: string;
  roomDescription?: string;
  roomTitleColor?: string;
  showInviteButton?: boolean;
}> {
  static contextType = MetadataContext;
  declare context: React.ContextType<typeof MetadataContext>;
  render() {
    const subscribeButton = <SubscribeButton />;
    return (
      <React.Fragment>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            padding: '8px',
            rowGap: '8px',
          }}
        >
          <a href="/" style={{ display: 'flex' }}>
            <div
              style={{
                marginRight: '15px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '28px',
              }}
            >
              💜🧡
            </div>
          </a>
          {this.props.roomTitle || this.props.roomDescription ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                marginRight: 10,
                marginLeft: 10,
              }}
            >
              <div
                style={{
                  fontSize: 30,
                  color: this.props.roomTitleColor || 'white',
                  fontWeight: 'bold',
                  letterSpacing: 1,
                }}
              >
                {this.props.roomTitle?.toUpperCase()}
              </div>
              <div style={{ marginTop: 4, color: 'rgb(255 255 255 / 63%)' }}>
                {this.props.roomDescription}
              </div>
            </div>
          ) : (
            <React.Fragment>
              <a href="/" style={{ display: 'flex' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      textTransform: 'uppercase',
                      fontWeight: 700,
                      background:
                        'linear-gradient(90deg, #8A2BE2 0%, #9B59B6 20%, #C44569 40%, #E55039 60%, #FF6B47 80%, #FF8C00 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      fontSize: '30px',
                      lineHeight: '30px',
                      fontFamily: 'Inter, sans-serif',
                      letterSpacing: '2px',
                      filter: 'drop-shadow(0 0 8px rgba(138, 43, 226, 0.3))',
                    }}
                  >
                    Morukatu
                  </div>
                </div>
              </a>
            </React.Fragment>
          )}
          <Announce />
          <div
            className={appStyles.mobileStack}
            style={{
              display: 'flex',
              marginLeft: 'auto',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {/* Sadece logo ve isim - diğer butonlar kaldırıldı */}
          </div>
        </div>
      </React.Fragment>
    );
  }
}
